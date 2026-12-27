import type { ReactNode } from 'react';

export function Heading({ children, className, link }: { children: ReactNode; className?: string; link?: ReactNode }) {
    return (
        <div
            className={`relative pt-[100px] text-center before:absolute before:top-0 before:left-1/2 before:h-[71px] before:w-0.5 before:-translate-x-1/2 before:origin-top before:bg-accent before:scroll-line ${className}`}
        >
            <h2 className='scroll-rise font-display text-[31px]/9 uppercase'>{children}</h2>

            {link && (
                <div className='mt-5 flex items-center justify-center font-title text-[15px]/8 text-accent md:absolute md:right-0 md:bottom-0.5 md:mt-0'>
                    {link}
                </div>
            )}
        </div>
    );
}
