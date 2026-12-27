import Link from 'next/link';
import { getHotelsByIds, type PhotoNote } from '@/lib/content';
import type { Locale } from '@/lib/i18n';
import { Photo } from './Photo';

interface Props {
    title?: string;
    image?: string;
    notes: PhotoNote[];
    locale: Locale;
}

export async function PhotoNotes({ title, image, notes, locale }: Props) {
    // References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
    const hotels = await getHotelsByIds(
        locale,
        notes.flatMap(x => x.hotel?.id ?? []),
    );

    const getAnchor = (index: number) => `note-${image?.substring(0, 8)}-${index + 1}`;

    return (
        <section data-testid='photo-notes'>
            {title && <h2 className='mb-8 text-3xl'>{title}</h2>}

            <div className='grid items-start gap-8 md:grid-cols-[2fr_1fr] md:gap-10'>
                <div className='relative'>
                    <Photo id={image} alt={title ?? ''} sizes='(min-width: 768px) 66vw, 100vw' className='rounded-box' />

                    {notes.map((note, index) => (
                        <a
                            key={index}
                            href={`#${getAnchor(index)}`}
                            aria-label={note.title}
                            style={{ left: `${note.x}%`, top: `${note.y}%` }}
                            className='absolute grid size-9 -translate-1/2 place-items-center rounded-full bg-base-100 font-semibold text-base-content shadow-md outline-offset-2 transition-transform motion-safe:hover:scale-110'
                        >
                            {index + 1}
                        </a>
                    ))}
                </div>

                <ol>
                    {notes.map((note, index) => {
                        const hotel = hotels.items.find(x => x.id === note.hotel?.id);

                        return (
                            <li
                                key={index}
                                id={getAnchor(index)}
                                className='grid scroll-mt-8 grid-cols-[1.5rem_1fr] gap-x-3 border-t border-base-300 px-3 py-4 last:border-b target:bg-base-200'
                            >
                                <span className='font-semibold text-secondary'>{index + 1}</span>

                                <div>
                                    <h3 className='text-xl'>{note.title}</h3>

                                    {note.text && <p className='mt-1'>{note.text}</p>}
                                    {hotel && (
                                        <Link href={`/${locale}/hotels/${hotel.slug}`} className='link mt-1 inline-block'>
                                            {hotel.name}
                                        </Link>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
