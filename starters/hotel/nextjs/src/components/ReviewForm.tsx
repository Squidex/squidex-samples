'use client';

import { useActionState, useId } from 'react';
import type { Messages } from '@/lib/i18n';
import { sendReview, type ReviewState } from '@/lib/review';
import { FormError, FormField } from './FormField';

interface Props {
    hotelId: string;
    messages: Messages['reviews'];
}

const INITIAL: ReviewState = { status: 'initial', errors: [], values: {} };

export function ReviewForm({ hotelId, messages }: Props) {
    const [state, action, isPending] = useActionState(sendReview, INITIAL);
    const textErrorId = useId();

    if (state.status === 'success') {
        return (
            <p role='status' className='alert alert-success text-base'>
                {messages.success}
            </p>
        );
    }

    const getError = (name: keyof Messages['reviews']['errors']) => (state.errors.includes(name) ? messages.errors[name] : undefined);

    const ratingError = getError('rating');
    const textError = getError('text');

    return (
        <form action={action} noValidate className='grid gap-5'>
            {/* Do not use "bind" for these values. Next.js hangs if the form is sent without JavaScript. */}
            <input type='hidden' name='hotelId' value={hotelId} />

            <FormField
                name='name'
                label={messages.name}
                error={getError('name')}
                defaultValue={state.values.name}
                autoComplete='name'
                maxLength={100}
            />

            <fieldset>
                <legend className='mb-1'>{messages.rating}</legend>

                {/* The key applies the default value again after the form has been sent. */}
                <div key={state.values.rating} className='rating rating-lg'>
                    <input
                        type='radio'
                        name='rating'
                        value=''
                        defaultChecked={!state.values.rating}
                        aria-hidden
                        className='rating-hidden'
                    />

                    {['1', '2', '3', '4', '5'].map(value => (
                        <input
                            key={value}
                            type='radio'
                            name='rating'
                            value={value}
                            defaultChecked={state.values.rating === value}
                            aria-label={`${value} ${messages.stars}`}
                            className='mask mask-star-2 bg-warning'
                        />
                    ))}
                </div>

                {ratingError && <FormError error={ratingError} />}
            </fieldset>

            <label className='block'>
                <span className='mb-1 block'>{messages.text}</span>

                <textarea
                    name='text'
                    rows={4}
                    required
                    maxLength={1000}
                    defaultValue={state.values.text}
                    aria-invalid={!!textError}
                    aria-describedby={textError ? textErrorId : undefined}
                    className={`textarea textarea-lg w-full text-base ${textError ? 'textarea-error' : ''}`}
                />

                {textError && <FormError id={textErrorId} error={textError} />}
            </label>

            {/* People do not see this field, so only bots fill it. */}
            <input name='website' tabIndex={-1} autoComplete='off' aria-hidden className='hidden' />

            {state.status === 'failed' && (
                <p role='alert' className='alert alert-error text-base'>
                    {messages.failed}
                </p>
            )}

            <button type='submit' disabled={isPending} className='btn btn-primary btn-lg justify-self-start text-base'>
                {isPending ? messages.sending : messages.send}
            </button>
        </form>
    );
}
