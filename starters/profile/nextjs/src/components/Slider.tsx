'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

const BUTTON =
    'absolute top-[calc(50%+8px)] hidden -translate-y-1/2 cursor-pointer items-center gap-[15px] font-display text-[31px] text-base-content uppercase transition-opacity disabled:cursor-default disabled:opacity-15 xl:flex';

export function Slider({ children }: { children: ReactNode }) {
    const list = useRef<HTMLUListElement>(null);
    const [index, setIndex] = useState(0);
    const [steps, setSteps] = useState(0);

    useEffect(() => {
        const element = list.current!;

        const update = () => {
            const width = element.firstElementChild?.clientWidth || 1;

            setIndex(Math.round(element.scrollLeft / width));
            setSteps(Math.round((element.scrollWidth - element.clientWidth) / width));
        };

        const observer = new ResizeObserver(update);

        observer.observe(element);
        element.addEventListener('scroll', update);

        return () => {
            observer.disconnect();
            element.removeEventListener('scroll', update);
        };
    }, []);

    const goTo = (newIndex: number) => {
        const width = list.current!.firstElementChild!.clientWidth;

        list.current!.scrollTo({ left: newIndex * width, behavior: 'smooth' });
    };

    return (
        <div className='scroll-rise relative'>
            <ul ref={list} className='carousel w-full md:-ml-[38px] md:w-[calc(100%+38px)]'>
                {Children.map(children, child => (
                    <li className='carousel-item box-border block w-full py-[35px] md:w-1/2 md:pl-[38px] lg:w-1/3'>{child}</li>
                ))}
            </ul>

            {steps > 0 && (
                <>
                    <button
                        type='button'
                        className={`${BUTTON} right-[calc(100%+27px)]`}
                        disabled={index === 0}
                        onClick={() => goTo(index - 1)}
                    >
                        Prev
                        <span className='-ml-2 h-0.5 w-[35px] bg-current' />
                    </button>

                    <button
                        type='button'
                        className={`${BUTTON} left-[calc(100%+27px)]`}
                        disabled={index >= steps}
                        onClick={() => goTo(index + 1)}
                    >
                        <span className='h-0.5 w-[35px] bg-current' />
                        Next
                    </button>

                    <div className='absolute inset-x-0 -bottom-7 flex justify-center gap-2.5 lg:-bottom-2 xl:hidden'>
                        {Array.from({ length: steps + 1 }, (_, i) => (
                            <button
                                key={i}
                                type='button'
                                aria-label={`Go to project ${i + 1}`}
                                className={`size-2.5 cursor-pointer rounded-full bg-white ${i === index ? 'opacity-75' : 'opacity-25'}`}
                                onClick={() => goTo(i)}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
