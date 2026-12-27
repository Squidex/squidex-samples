'use client';

import { useActionState } from 'react';
import { requestBooking, type BookingState } from '@/lib/booking';
import type { Locale, Messages } from '@/lib/i18n';
import { FormField } from './FormField';

interface Props {
    hotelId: string;
    roomId?: string;
    locale: Locale;
    messages: Messages['booking'];
}

const INITIAL: BookingState = { status: 'initial', errors: [], values: {} };

export function BookingForm({ hotelId, roomId, locale, messages }: Props) {
    const [state, action, isPending] = useActionState(requestBooking, INITIAL);

    if (state.status === 'success') {
        return (
            <p role='status' className='alert alert-success text-base'>
                {messages.success}
            </p>
        );
    }

    const field = (name: keyof Messages['booking']['errors'], attributes: React.InputHTMLAttributes<HTMLInputElement>) => (
        <FormField
            name={name}
            label={messages[name]}
            error={state.errors.includes(name) ? messages.errors[name] : undefined}
            defaultValue={state.values[name]}
            {...attributes}
        />
    );

    return (
        <form action={action} noValidate className='grid gap-5 sm:grid-cols-2'>
            {/* Do not use "bind" for these values. Next.js hangs if the form is sent without JavaScript. */}
            <input type='hidden' name='hotelId' value={hotelId} />
            <input type='hidden' name='roomId' value={roomId ?? ''} />
            <input type='hidden' name='locale' value={locale} />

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
