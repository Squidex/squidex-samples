<?php

namespace App\Content;

use App\Data\Hotel;
use App\Data\TextPart;
use App\Site;
use Dom\Element;
use Dom\HTMLDocument;
use Dom\Node;
use SplObjectStorage;
use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

class RichText
{
    // Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
    private const CONTENT_LINK = '~(?:^contents?:|/api/content/[^/]+/[^/]+/)([\w-]+)/?$~';

    private readonly HtmlSanitizer $sanitizer;

    public function __construct(private readonly Site $site)
    {
        $config = new HtmlSanitizerConfig()->allowSafeElements()->allowRelativeLinks()->allowRelativeMedias()->withMaxInputLength(-1);

        $this->sanitizer = new HtmlSanitizer($config);
    }

    /**
     * Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card.
     *
     * @param  Hotel[]  $hotels
     * @return TextPart[]
     */
    public function getParts(string $text, array $hotels = []): array
    {
        $document = HTMLDocument::createFromString("<!doctype html><body>$text", LIBXML_NOERROR, 'UTF-8');
        $links = $this->replaceLinks($document, $hotels);

        $parts = [new TextPart];
        foreach ($document->body->childNodes as $node) {
            $hotel = $this->findSingleHotel($node, $links);

            if ($hotel) {
                array_push($parts, new TextPart(hotel: $hotel), new TextPart);
            } else {
                end($parts)->html .= $document->saveHtml($node);
            }
        }

        foreach ($parts as $part) {
            $part->html = trim($this->sanitizer->sanitize($part->html));
        }

        return array_values(array_filter($parts, fn (TextPart $x) => $x->html !== '' || $x->hotel));
    }

    /**
     * Changes the links to the pages of the hotels and returns the hotel for each link.
     *
     * @param  Hotel[]  $hotels
     * @return SplObjectStorage<Node, Hotel>
     */
    private function replaceLinks(HTMLDocument $document, array $hotels): SplObjectStorage
    {
        $hotels = array_column($hotels, null, 'id');
        $result = new SplObjectStorage;

        foreach ($document->querySelectorAll('a[href]') as $link) {
            if (! preg_match(self::CONTENT_LINK, $link->getAttribute('href'), $match)) {
                continue;
            }

            $hotel = $hotels[$match[1]] ?? null;
            if ($hotel) {
                $link->setAttribute('href', "/{$this->site->locale}/hotels/$hotel->slug");
                $result[$link] = $hotel;
            } else {
                // Keep only the text if the hotel is not published.
                $link->replaceWith(...$link->childNodes);
            }
        }

        return $result;
    }

    /** @param  SplObjectStorage<Node, Hotel>  $links */
    private function findSingleHotel(Node $node, SplObjectStorage $links): ?Hotel
    {
        if (! $node instanceof Element || $node->localName !== 'p') {
            return null;
        }

        $children = array_values(array_filter(
            iterator_to_array($node->childNodes),
            fn (Node $x) => $x instanceof Element || trim($x->textContent) !== '',
        ));

        return count($children) === 1 && $links->contains($children[0]) ? $links[$children[0]] : null;
    }
}
