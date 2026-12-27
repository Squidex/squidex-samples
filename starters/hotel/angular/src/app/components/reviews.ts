import { Component, computed, input } from '@angular/core';
import type { Review } from '../lib/content';
import { getMessages, type Locale } from '../lib/i18n';
import { Rating } from './rating';
import { ReviewForm } from './review-form';
import { Stars } from './stars';

@Component({
    selector: 'section[appReviews]',
    imports: [Rating, ReviewForm, Stars],
    templateUrl: './reviews.html',
    host: { class: 'mt-16 scroll-mt-8' },
})
export class Reviews {
    public readonly reviews = input.required<Review[]>({ alias: 'appReviews' });

    public readonly hotelId = input.required<string>();

    public readonly locale = input.required<Locale>();

    protected readonly messages = computed(() => getMessages(this.locale()).reviews);
}
