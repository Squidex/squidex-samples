<?php

namespace App;

use Illuminate\Support\Carbon;
use Illuminate\Support\Fluent;
use Squidex\Client\Model\ContentDto;
use Squidex\Client\Model\QueryDto;
use Squidex\Client\SquidexClient;

class ProfileService
{
    public function __construct(private readonly SquidexClient $client) {}

    /** @return array<string, mixed> The data of the view "index". */
    public function get(): array
    {
        $basics = $this->query('basics')[0] ?? new Fluent;
        $basics->emailUrl = $basics->emailAddress ? "mailto:$basics->emailAddress" : null;
        $basics->links = $this->getLinks($basics);

        $experience = $this->query('experience', ['path' => 'data.from.iv', 'order' => 'descending']);
        $education = $this->query('education', ['path' => 'data.from.iv', 'order' => 'descending']);

        return [
            'title' => trim("$basics->firstName $basics->lastName"),
            'basics' => $basics,
            'projects' => $this->query('projects', ['path' => 'data.year.iv', 'order' => 'descending']),
            'experience' => array_map(fn ($x) => $this->toTimelineItem($x, $x->position, $x->company), $experience),
            'skills' => $this->query('skills', ['path' => 'data.name.iv', 'order' => 'ascending']),
            'education' => array_map(fn ($x) => $this->toTimelineItem($x, $x->degree, $x->school), $education),
            'publications' => $this->query('publications'),
        ];
    }

    /** @return Fluent[] Fluent returns null for fields without value. */
    private function query(string $schema, ?array $sort = null): array
    {
        $contents = $this->client->contents()->getContentsPost(
            $schema,
            new QueryDto(['q' => ['sort' => array_filter([$sort])]]),
            // Returns "name": "..." instead of "name": { "iv": "..." }.
            flatten: true,
        );

        return array_map(fn (ContentDto $x) => new Fluent($x->getData()), $contents->getItems());
    }

    /** @return object[] */
    private function getLinks(Fluent $basics): array
    {
        $links = [
            (object) ['name' => 'Github', 'url' => $basics->githubLink, 'icon' => 'social-github'],
            (object) ['name' => 'Twitter', 'url' => $basics->twitterLink, 'icon' => 'social-twitter'],
            (object) ['name' => 'LinkedIn', 'url' => $basics->linkedInLink, 'icon' => 'social-linkedin'],
            (object) ['name' => 'Blog', 'url' => $basics->blogLink, 'icon' => 'social-blog'],
        ];

        return array_filter($links, fn ($x) => $x->url);
    }

    private function toTimelineItem(Fluent $source, ?string $title, ?string $text): object
    {
        $from = Carbon::parse($source->from)->format('M Y');
        $to = $source->to ? Carbon::parse($source->to)->format('M Y') : 'Now';

        return (object) ['title' => $title, 'text' => $text, 'logo' => $source->logo, 'period' => "$from - $to"];
    }
}
