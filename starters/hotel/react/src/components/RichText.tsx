import type { HotelSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { getTextParts } from '../lib/richtext';
import { HotelTeaser } from './HotelCard';

interface Props {
    html: string;
    hotels?: HotelSummary[];
    locale: Locale;
    className?: string;
}

export function RichText({ html, hotels = [], locale, className = '' }: Props) {
    return (
        <div className={`grid gap-8 *:min-w-0 ${className}`}>
            {getTextParts(html, hotels, locale).map((part, index) =>
                part.hotel ? (
                    <HotelTeaser key={index} hotel={part.hotel} locale={locale} />
                ) : (
                    <div
                        key={index}
                        className='prose prose-lg max-w-[65ch] prose-headings:font-normal *:first:mt-0 *:last:mb-0'
                        dangerouslySetInnerHTML={{ __html: part.html }}
                    />
                ),
            )}
        </div>
    );
}
