'use client';

import { Children, useState, type ReactNode } from 'react';

export function ShowMore({ children, count }: { children: ReactNode; count: number }) {
    const [showAll, setShowAll] = useState(false);

    const items = Children.toArray(children);

    return (
        <>
            <ul className='grid gap-[18px] pt-[18px]'>
                {items.slice(0, showAll ? items.length : count).map((item, i) => (
                    <li
                        key={i}
                        className='scroll-rise bg-neutral-light transition-colors duration-300 first:bg-primary not-first:hover:bg-[#1d5089]'
                    >
                        {item}
                    </li>
                ))}
            </ul>

            {items.length > count && !showAll && (
                <button
                    type='button'
                    className='btn mt-[18px] h-[62px] w-full border-neutral-light bg-[#0e3866] font-title text-[15px] font-normal text-primary hover:bg-neutral-light hover:text-white'
                    onClick={() => setShowAll(true)}
                >
                    Show More...
                </button>
            )}
        </>
    );
}
