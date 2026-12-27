import DOMPurify from 'dompurify';
import type { HotelSummary } from './content';
import type { Locale } from './i18n';

export type TextPart = { html: string; hotel?: undefined } | { hotel: HotelSummary };

// Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
const CONTENT_LINK = /(?:^contents?:|\/api\/content\/[^/]+\/[^/]+\/)([\w-]+)\/?$/;

const RULES = {
    FORBID_ATTR: ['class', 'style'],
    FORBID_TAGS: ['button', 'form', 'input', 'select', 'style', 'textarea'],
    USE_PROFILES: { html: true },
};

// Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card.
export function getTextParts(source: string, hotels: HotelSummary[], locale: Locale): TextPart[] {
    // The parsed document does not run scripts or load images.
    const { body } = new DOMParser().parseFromString(source, 'text/html');

    const parts: TextPart[] = [];
    const cards = new Map<Node, HotelSummary>();

    for (const link of body.querySelectorAll('a')) {
        const id = CONTENT_LINK.exec(link.getAttribute('href') ?? '')?.[1];

        if (!id) {
            continue;
        }

        const hotel = hotels.find(x => x.id === id);

        if (!hotel) {
            // Keep only the text if the hotel is not published.
            link.replaceWith(...link.childNodes);
            continue;
        }

        link.setAttribute('href', `/${locale}/hotels/${hotel.slug}`);

        const parent = link.parentElement;

        if (parent?.tagName === 'P' && parent.children.length === 1 && parent.textContent.trim() === link.textContent.trim()) {
            cards.set(parent, hotel);
        }
    }

    let text = body.ownerDocument.createElement('div');

    const addHtml = () => {
        const clean = DOMPurify.sanitize(text.innerHTML, RULES);

        if (clean.trim()) {
            parts.push({ html: clean });
        }

        text = body.ownerDocument.createElement('div');
    };

    for (const node of [...body.childNodes]) {
        const hotel = cards.get(node);

        if (hotel) {
            addHtml();
            parts.push({ hotel });
        } else {
            text.append(node);
        }
    }

    addHtml();

    return parts;
}
