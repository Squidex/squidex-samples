import type { Basics } from '../lib/content';
import { LegalTerms } from './LegalTerms';

export function Footer({ basics }: { basics: Basics }) {
    return (
        <footer className='overflow-clip bg-neutral pt-[70px] pb-[25px] text-neutral-content'>
            <div className='container-page text-center'>
                <div className='absolute top-[50px] left-0 h-[59px] w-[15px] bg-secondary xl:-top-[100px] min-[1360px]:-left-[168px]' />
                <div className='absolute right-0 -bottom-[75px] size-[72px] scroll-turn border-16 border-secondary xl:-right-[219px] xl:bottom-[230px]' />

                <h2 className='scroll-rise mx-auto mb-10 max-w-[380px] font-display text-[31px]/[45px] uppercase md:mb-12'>
                    Would you like to discuss your next project?
                </h2>

                {basics.emailAddress && (
                    <a
                        href={`mailto:${basics.emailAddress}`}
                        className='btn relative top-0 h-[71px] gap-[25px] rounded-full px-[25px] pr-[35px] font-title text-base font-medium btn-accent hover:-top-2.5 hover:bg-[#faff7d]'
                    >
                        <img src='/images/email-icon.png' alt='' width={27} height={21} /> Email Me
                    </a>
                )}

                <div className='mt-[33px] flex flex-col-reverse items-center justify-between md:flex-row'>
                    <LegalTerms text={basics.legalTerms} />

                    <a href='https://squidex.io' className='transition-opacity duration-300 hover:opacity-80'>
                        <img src='/images/power-by.png' alt='Powered by Squidex' />
                    </a>
                </div>
            </div>
        </footer>
    );
}
