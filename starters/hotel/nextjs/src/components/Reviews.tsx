import type { Review } from '@/lib/content';
import { formatRating, getMessages, type Locale } from '@/lib/i18n';
import { ReviewForm } from './ReviewForm';

export function Reviews({ hotelId, reviews, locale }: { hotelId: string; reviews: Review[]; locale: Locale }) {
    const { reviews: messages } = getMessages(locale);

    return (
        <section id='reviews' className='mt-16 scroll-mt-8'>
            <h2 className='text-3xl'>{messages.title}</h2>

            {reviews.length > 0 ? (
                <>
                    <Rating reviews={reviews} locale={locale} className='mt-2' />

                    <ul className='mt-8 grid gap-6 md:grid-cols-2'>
                        {reviews.map(review => (
                            <li
                                key={review.id}
                                className='rounded-box bg-base-200 p-6'
                                data-testid='review'
                                squidex-token={review.editToken}
                            >
                                <Stars value={review.rating} label={`${review.rating} ${messages.stars}`} />

                                <p className='mt-3'>{review.text}</p>
                                <p className='mt-3 text-base-content/70'>{review.name}</p>
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <p className='mt-2'>{messages.empty}</p>
            )}

            <details className='mt-8 max-w-3xl'>
                <summary className='btn text-base'>{messages.write}</summary>

                <p className='mt-6 mb-6'>{messages.intro}</p>

                <ReviewForm hotelId={hotelId} messages={messages} />
            </details>
        </section>
    );
}

// The average of all published reviews, for example "4.5 out of 5, 2 reviews".
export function Rating({ reviews, locale, className = '' }: { reviews: Review[]; locale: Locale; className?: string }) {
    const { count, stars } = getMessages(locale).reviews;

    const average = reviews.reduce((sum, x) => sum + x.rating, 0) / reviews.length;

    return (
        <p className={`flex flex-wrap items-center gap-x-3 ${className}`} data-testid='rating'>
            <Stars value={Math.round(average)} />

            <span>
                {formatRating(average, locale)} {stars}, {reviews.length} {reviews.length === 1 ? count.one : count.other}
            </span>
        </p>
    );
}

function Stars({ value, label }: { value: number; label?: string }) {
    return (
        <span className='flex gap-0.5' role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
            {[1, 2, 3, 4, 5].map(x => (
                <span key={x} className={`mask size-4 mask-star-2 ${x > value ? 'bg-base-300' : 'bg-warning'}`} />
            ))}
        </span>
    );
}
