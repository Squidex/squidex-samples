<?php

namespace App\Content;

use App\Data\Hotel;
use App\Data\Post;
use App\Site;
use RuntimeException;
use Squidex\Client\SquidexClient;

/** GraphQL returns a page, post or destination with all references in one request. */
class GraphQlService
{
    // The aliases are required, because the field "text" has another type in the other components.
    private const SECTIONS = <<<'GRAPHQL'

        __typename
            ... on GalleryComponent { caption images { id } }
            ... on HotelListComponent { title hotels { ...HotelCard } }
            ... on PhotoNotesComponent { title photo }
            ... on QuoteComponent { quote: text source }
            ... on TextComponent { content: text { text contents { ...HotelCard } } }

        GRAPHQL;

    private const HOTEL_FRAGMENT = <<<'GRAPHQL'

        fragment HotelCard on Hotels {
            id
            editToken @include(if: $preview)
            flatData { name slug place summary priceFrom photos { id } }
        }
        GRAPHQL;

    private const POST_QUERY = <<<'GRAPHQL'
        query PostBySlug($filter: String!, $preview: Boolean!) {
            items: queryPostsContents(filter: $filter, top: 1) {
                id
                editToken @include(if: $preview)
                flatData {
                    title summary category published
                    cover { id }
                    author { id flatData { name role } }
                    body {
        GRAPHQL.self::SECTIONS.<<<'GRAPHQL'
        }
                }
            }
        }
        GRAPHQL.self::HOTEL_FRAGMENT;

    private const PAGE_QUERY = <<<'GRAPHQL'
        query PageBySlug($filter: String!, $preview: Boolean!) {
            items: queryPagesContents(filter: $filter, top: 1) {
                id
                editToken @include(if: $preview)
                flatData {
                    title description
                    sections {
        GRAPHQL.self::SECTIONS.<<<'GRAPHQL'
        ... on HeroComponent { title intro: text image { id } linkText linkUrl }
                        ... on LatestPostsComponent { title count }
                        ... on OfferListComponent { title }
                    }
                }
            }
        }
        GRAPHQL.self::HOTEL_FRAGMENT;

    // The tree has three levels: continents, countries and places. One query returns the levels above and below a destination.
    private const DESTINATION_QUERY = <<<'GRAPHQL'
        query DestinationBySlug($filter: String!, $preview: Boolean!) {
            items: queryDestinationsContents(filter: $filter, top: 1) {
                editToken @include(if: $preview)
                flatData {
                    name slug summary
                    photo { id }
                    parent { flatData { name slug parent { flatData { name slug } } } }
                }
                referencingHotelsContents { ...HotelCard }
                referencingPostsContents { ...PostCard }
                referencingDestinationsContents(orderby: "data/slug/iv") {
                    ...ChildDestination
                    referencingDestinationsContents(orderby: "data/slug/iv") { ...ChildDestination }
                }
            }
        }
        fragment ChildDestination on Destinations {
            flatData { name slug }
            referencingHotelsContents { ...HotelCard }
            referencingPostsContents { ...PostCard }
        }
        fragment PostCard on Posts {
            id
            editToken @include(if: $preview)
            flatData { title slug summary category published cover { id } }
        }
        GRAPHQL.self::HOTEL_FRAGMENT;

    public function __construct(
        private readonly SquidexClient $client,
        private readonly ContentService $contents,
        private readonly SectionFactory $sections,
        private readonly Site $site,
    ) {}

    /** @return array<string, mixed>|null */
    public function getPost(string $slug): ?array
    {
        $source = $this->query(self::POST_QUERY, $slug);
        if (! $source) {
            return null;
        }

        $data = $source->flatData;
        $data->slug = $slug;

        $post = Post::fromGraphQl($source);
        [$related] = $this->contents->getPosts(take: 2, category: $post->category, exclude: $post->id);

        $author = $data->author[0]->flatData ?? null;

        return [
            'post' => $post,
            'author' => $author ? implode(', ', array_filter([$author->name, $author->role])) : null,
            'related' => $related,
            'sections' => $this->sections->create($data->body),
        ];
    }

    public function getPage(string $slug): ?object
    {
        $source = $this->query(self::PAGE_QUERY, $slug);
        if (! $source) {
            return null;
        }

        return (object) [
            'editToken' => $source->editToken ?? null,
            'title' => $source->flatData->title,
            'description' => $source->flatData->description,
            'sections' => $this->sections->create($source->flatData->sections),
        ];
    }

    public function getDestination(string $slug): ?object
    {
        $source = $this->query(self::DESTINATION_QUERY, $slug);
        if (! $source) {
            return null;
        }

        $data = $source->flatData;
        $parent = $data->parent[0]->flatData ?? null;
        $children = $source->referencingDestinationsContents;

        // The hotels and posts of the lower levels also belong to a destination.
        $levels = [$source, ...$children, ...array_merge(...array_column($children, 'referencingDestinationsContents'))];
        $posts = array_map(Post::fromGraphQl(...), array_merge(...array_column($levels, 'referencingPostsContents')));

        usort($posts, fn (Post $x, Post $y) => $y->published <=> $x->published);

        return (object) [
            'editToken' => $source->editToken ?? null,
            'name' => $data->name,
            'summary' => $data->summary,
            'photo' => $data->photo[0]->id ?? null,
            // From the continent down to the parent of this destination.
            'path' => array_filter([$parent->parent[0]->flatData ?? null, $parent]),
            'children' => array_column($children, 'flatData'),
            'hotels' => array_map(Hotel::fromGraphQl(...), array_merge(...array_column($levels, 'referencingHotelsContents'))),
            'posts' => $posts,
        ];
    }

    private function query(string $query, string $slug): ?object
    {
        $variables = [
            // Double the quotes, because the slug comes from the address.
            'filter' => "data/slug/iv eq '".str_replace("'", "''", $slug)."'",
            'preview' => $this->site->isPreview,
        ];

        $result = $this->client->contents()->postGraphQL(
            unpublished: $this->site->isPreview ?: null,
            body: ['query' => $query, 'variables' => $variables],
            languages: $this->site->locale,
        );

        // GraphQL returns errors with the status code 200.
        if (! empty($result->errors)) {
            throw new RuntimeException('The GraphQL query failed: '.json_encode($result->errors));
        }

        return $result->data->items[0] ?? null;
    }
}
