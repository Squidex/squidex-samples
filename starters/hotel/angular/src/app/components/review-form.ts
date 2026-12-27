import { Component, computed, input, signal } from '@angular/core';
import type { Messages } from '../lib/i18n';
import { sendReview, type ReviewState } from '../lib/review';

@Component({
    selector: 'app-review-form',
    templateUrl: './review-form.html',
})
export class ReviewForm {
    public readonly hotelId = input.required<string>();

    public readonly messages = input.required<Messages['reviews']>();

    protected readonly isPending = signal(false);

    protected readonly state = signal<ReviewState>({ status: 'initial', errors: [], values: {} });

    protected readonly hasError = computed(() => {
        const { errors } = this.state();

        return { name: errors.includes('name'), rating: errors.includes('rating'), text: errors.includes('text') };
    });

    protected async submit(event: Event) {
        event.preventDefault();

        this.isPending.set(true);

        this.state.set(await sendReview(this.hotelId(), this.state(), new FormData(event.target as HTMLFormElement)));
        this.isPending.set(false);
    }
}
