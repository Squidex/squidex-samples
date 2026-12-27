'use client';

import { useRef } from 'react';

export function LegalTerms({ text }: { text?: string }) {
    const dialog = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button
                type='button'
                className='cursor-pointer leading-[46px] text-[#79b3f5] hover:underline'
                onClick={() => dialog.current!.showModal()}
            >
                Legal Terms
            </button>

            <dialog ref={dialog} className='modal'>
                <div className='modal-box max-w-[500px] p-[30px] text-center text-muted md:p-[50px]'>
                    <form method='dialog'>
                        <button className='btn absolute top-2.5 right-2.5 btn-square btn-ghost btn-sm' aria-label='Close'>
                            ✕
                        </button>
                    </form>

                    <h3 className='pb-[22px] font-title text-[17px] text-primary'>Legal Terms</h3>
                    <p className='whitespace-pre-line'>{text}</p>
                </div>

                <form method='dialog' className='modal-backdrop'>
                    <button>Close</button>
                </form>
            </dialog>
        </>
    );
}
