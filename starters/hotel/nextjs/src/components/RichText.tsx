import sanitizeHtml from 'sanitize-html';
import type { HotelSummary } from '@/lib/content';
import type { Locale } from '@/lib/i18n';
import { HotelTeaser } from './HotelCard';

// Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
const CONTENT_LINK = /(?:^contents?:|\/api\/content\/[^/]+\/[^/]+\/)([\w-]+)\/?$/;

// A link to a hotel that is alone in a paragraph.
const HOTEL_PARAGRAPH = /<p>\s*<a [^>]*data-hotel="([^"]+)"[^>]*>[^<]*<\/a>\s*<\/p>/;

interface Props {
    html: string;
    hotels?: HotelSummary[];
    locale: Locale;
    className?: string;
}

export function RichText({ html, hotels = [], locale, className = '' }: Props) {
    const clean = sanitizeHtml(html, {
        allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
        allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, a: ['data-hotel', 'href'] },
        transformTags: {
            a: (_, { href = '' }): sanitizeHtml.Tag => {
                const id = CONTENT_LINK.exec(href)?.[1];

                if (!id) {
                    return { tagName: 'a', attribs: { href } };
                }

                const hotel = hotels.find(x => x.id === id);

                // Keep only the text if the hotel is not published.
                return hotel
                    ? { tagName: 'a', attribs: { href: `/${locale}/hotels/${hotel.slug}`, 'data-hotel': id } }
                    : { tagName: 'span', attribs: {} };
            },
        },
    });

    // The pattern has one group, so every second part is the ID of a hotel.
    const parts = clean.split(HOTEL_PARAGRAPH);

    return (
        <div className={`grid gap-8 *:min-w-0 ${className}`}>
            {parts.map((part, index) => {
                if (index % 2 === 1) {
                    const hotel = hotels.find(x => x.id === part);

                    return hotel && <HotelTeaser key={index} hotel={hotel} locale={locale} />;
                }

                return (
                    part.trim() && (
                        <div
                            key={index}
                            className='prose prose-lg max-w-[65ch] prose-headings:font-normal *:first:mt-0 *:last:mb-0'
                            dangerouslySetInnerHTML={{ __html: part }}
                        />
                    )
                );
            })}
        </div>
    );
}
