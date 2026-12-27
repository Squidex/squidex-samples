import type { Messages } from './i18n';
import { request } from './squidex';

export interface ReviewState {
    status: 'failed' | 'initial' | 'invalid' | 'success';
    errors: (keyof Messages['reviews']['errors'])[];
    values: Record<string, string>;
}

// The same rule is part of the script in Squidex.
const LINK = /https?:|www\./i;

export async function sendReview(hotelId: string, _: ReviewState, form: FormData): Promise<ReviewState> {
    const get = (name: string) => String(form.get(name) ?? '').trim();

    const values = { name: get('name'), rating: get('rating'), text: get('text') };

    // Pretend that everything is fine, so that bots do not try again.
    if (get('website')) {
        return { status: 'success', errors: [], values: {} };
    }

    const errors: ReviewState['errors'] = [];

    if (!values.name || values.name.length > 100) {
        errors.push('name');
    }

    if (!/^[1-5]$/.test(values.rating)) {
        errors.push('rating');
    }

    if (values.text.length < 10 || values.text.length > 1000 || LINK.test(values.text)) {
        errors.push('text');
    }

    if (errors.length > 0) {
        return { status: 'invalid', errors, values };
    }

    try {
        // The review is a draft until an editor publishes it.
        await request('reviews', {
            body: {
                name: { iv: values.name },
                hotel: { iv: [hotelId] },
                rating: { iv: Number(values.rating) },
                text: { iv: values.text },
            },
        });

        return { status: 'success', errors: [], values: {} };
    } catch (error) {
        console.error('Failed to create the review.', error);

        return { status: 'failed', errors: [], values };
    }
}
