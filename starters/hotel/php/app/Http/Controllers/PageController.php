<?php

namespace App\Http\Controllers;

use App\Content\ContentService;
use App\Content\GraphQlService;
use App\Site;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PageController extends Controller
{
    private const CATEGORIES = ['design', 'food', 'places'];

    private const MAX_PAGE = 10_000;

    private const MAX_SEARCH_LENGTH = 100;

    private const POSTS_PER_PAGE = 4;

    public function __construct(
        private readonly ContentService $contents,
        private readonly GraphQlService $graphQl,
        private readonly Site $site,
    ) {}

    public function content(string $locale, string $slug = ''): Response|RedirectResponse
    {
        // The start page has its own address.
        if ($slug === 'home') {
            return redirect("/$locale");
        }

        $page = $this->graphQl->getPage($slug ?: 'home') ?? abort(404);

        return $this->page('content', $page->title, $page->description, data: ['page' => $page]);
    }

    public function journal(Request $request): Response
    {
        // Ignore unknown values, because they come from the address.
        $category = $this->getOption($request, 'category', self::CATEGORIES);
        $page = min(max((int) $this->getText($request, 'page'), 1), self::MAX_PAGE);
        $search = mb_substr($this->getText($request, 'search'), 0, self::MAX_SEARCH_LENGTH);

        [$posts, $total] = $this->contents->getPosts(self::POSTS_PER_PAGE, $page, $category, search: $search);

        $categoryLinks = [];
        foreach (['' => __('journal.all'), ...$this->getLabels('categories', self::CATEGORIES)] as $key => $label) {
            $categoryLinks[] = (object) [
                'url' => $this->getJournalUrl($key, $search),
                'label' => $label,
                'isActive' => $key === $category,
            ];
        }

        return $this->page('journal', __('journal.title'), __('journal.intro'), data: [
            'category' => $category,
            'categoryLinks' => $categoryLinks,
            'newerUrl' => $page > 1 ? $this->getJournalUrl($category, $search, $page - 1) : null,
            'olderUrl' => $page * self::POSTS_PER_PAGE < $total ? $this->getJournalUrl($category, $search, $page + 1) : null,
            'posts' => $posts,
            'search' => $search,
        ]);
    }

    public function post(string $locale, string $slug): Response
    {
        $data = $this->graphQl->getPost($slug) ?? abort(404);

        return $this->page('post', $data['post']->title, $data['post']->summary, $data['post']->photo, $data);
    }

    public function notFound(): Response
    {
        return $this->page('not-found', __('notFound.title'), data: ['isNotFound' => true])->setStatusCode(404);
    }

    /** Adds the language of the browser to addresses without language. */
    public function redirectToLocale(Request $request): RedirectResponse
    {
        $path = $request->path();

        if (in_array($request->segment(1), [...Site::LOCALES, 'api'], true) || str_contains($path, '.')) {
            abort(404);
        }

        $locale = $request->getPreferredLanguage(Site::LOCALES);
        $query = $request->getQueryString();

        return redirect(rtrim("/$locale/$path", '/').($query ? "?$query" : ''));
    }

    private function getJournalUrl(string $category, string $search, int $page = 1): string
    {
        $query = http_build_query(array_filter(['category' => $category, 'page' => $page > 1 ? $page : null, 'search' => $search]));

        return "/{$this->site->locale}/journal".($query ? "?$query" : '');
    }

    /**
     * @param  string[]  $keys
     * @return array<string, string>
     */
    private function getLabels(string $group, array $keys): array
    {
        return array_combine($keys, array_map(fn ($key) => __("$group.$key"), $keys));
    }
}
