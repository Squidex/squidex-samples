<?php

namespace App\Content;

use App\Data\Post;
use App\Site;
use RuntimeException;
use Squidex\Client\SquidexClient;

/** GraphQL returns a page or post with all hotels and authors in one request. */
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
                    }
                }
            }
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

        $post = Post::create($source->id, $source->editToken ?? null, $data, $data->cover[0]->id ?? null);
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
