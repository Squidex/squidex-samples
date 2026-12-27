import type { Locale, Messages } from './i18n';
import { request } from './squidex';

export interface BookingTarget {
    hotelId: string;
    roomId?: string;
    locale: Locale;
}

export interface BookingState {
    status: 'failed' | 'initial' | 'invalid' | 'success';
    errors: (keyof Messages['booking']['errors'])[];
    values: Record<string, string>;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function requestBooking(target: BookingTarget, _: BookingState, form: FormData): Promise<BookingState> {
    const get = (name: string) => String(form.get(name) ?? '').trim();

    const values = {
        name: get('name'),
        email: get('email'),
        arrival: get('arrival'),
        departure: get('departure'),
        guests: get('guests'),
        message: get('message'),
    };

    // Pretend that everything is fine, so that bots do not try again.
    if (get('website')) {
        return { status: 'success', errors: [], values: {} };
    }

    const errors: BookingState['errors'] = [];
    const guests = Number(values.guests);

    if (!values.name || values.name.length > 100) {
        errors.push('name');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.push('email');
    }

    if (!DATE.test(values.arrival) || values.arrival < new Date().toISOString().substring(0, 10)) {
        errors.push('arrival');
    }

    if (!DATE.test(values.departure) || values.departure <= values.arrival) {
        errors.push('departure');
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 8) {
        errors.push('guests');
    }

    if (errors.length > 0) {
        return { status: 'invalid', errors, values };
    }

    try {
        await request('booking-requests', {
            body: {
                name: { iv: values.name },
                email: { iv: values.email },
                hotel: { iv: [target.hotelId] },
                room: { iv: target.roomId ? [target.roomId] : [] },
                arrival: { iv: `${values.arrival}T00:00:00Z` },
                departure: { iv: `${values.departure}T00:00:00Z` },
                guests: { iv: guests },
                message: { iv: values.message.substring(0, 2000) },
                // The rule in Squidex answers in this language.
                language: { iv: target.locale },
            },
        });

        return { status: 'success', errors: [], values: {} };
    } catch (error) {
        console.error('Failed to create the booking request.', error);

        return { status: 'failed', errors: [], values };
    }
}
