'use client';

import { useActionState } from 'react';
import { requestBooking, type BookingState } from '@/lib/booking';
import type { Messages } from '@/lib/i18n';

interface Props {
    hotelId: string;
    messages: Messages['booking'];
}

const INITIAL: BookingState = { status: 'initial', errors: [], values: {} };

export function BookingForm({ hotelId, messages }: Props) {
    const [state, action, isPending] = useActionState(requestBooking.bind(null, hotelId), INITIAL);

    if (state.status === 'success') {
        return (
            <p role='status' className='alert alert-success text-base'>
                {messages.success}
            </p>
        );
    }

    const field = (name: keyof Messages['booking']['errors'], attributes: React.InputHTMLAttributes<HTMLInputElement>) => {
        const hasError = state.errors.includes(name);

        return (
            <label className='block'>
                <span className='mb-1 block'>{messages[name]}</span>

                <input
                    name={name}
                    required
                    defaultValue={state.values[name]}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? `${name}-error` : undefined}
                    className={`input input-lg w-full text-base ${hasError ? 'input-error' : ''}`}
                    {...attributes}
                />

                {hasError && (
                    <span id={`${name}-error`} className='mt-1 block text-base text-error'>
                        {messages.errors[name]}
                    </span>
                )}
            </label>
        );
    };

    return (
        <form action={action} noValidate className='grid gap-5 sm:grid-cols-2'>
            {field('name', { autoComplete: 'name', maxLength: 100 })}
            {field('email', { type: 'email', autoComplete: 'email' })}
            {field('arrival', { type: 'date' })}
            {field('departure', { type: 'date' })}
            {field('guests', { type: 'number', min: 1, max: 8, defaultValue: state.values.guests ?? '2' })}

            <label className='block sm:col-span-2'>
                <span className='mb-1 block'>{messages.message}</span>
                <textarea
                    name='message'
                    rows={4}
                    maxLength={2000}
                    defaultValue={state.values.message}
                    className='textarea textarea-lg w-full text-base'
                />
            </label>

            {/* People do not see this field, so only bots fill it. */}
            <input name='website' tabIndex={-1} autoComplete='off' aria-hidden className='hidden' />

            {state.status === 'failed' && (
                <p role='alert' className='alert alert-error text-base sm:col-span-2'>
                    {messages.failed}
                </p>
            )}

            <button type='submit' disabled={isPending} className='btn btn-primary btn-lg text-base sm:col-span-2 sm:justify-self-start'>
                {isPending ? messages.sending : messages.send}
            </button>
        </form>
    );
}
