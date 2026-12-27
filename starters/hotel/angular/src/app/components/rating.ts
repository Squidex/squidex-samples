import { Component, computed, input } from '@angular/core';
import type { Review } from '../lib/content';
import { formatRating, getMessages, type Locale } from '../lib/i18n';
import { Stars } from './stars';

// The average of all published reviews, for example "4.5 out of 5, 2 reviews".
@Component({
    selector: 'p[appRating]',
    imports: [Stars],
    template: `
        <app-stars [value]="stars()" />

        <span>{{ text() }}</span>
    `,
    host: { class: 'flex flex-wrap items-center gap-x-3', 'data-testid': 'rating' },
})
export class Rating {
    public readonly reviews = input.required<Review[]>({ alias: 'appRating' });

    public readonly locale = input.required<Locale>();

    private readonly average = computed(() => this.reviews().reduce((sum, x) => sum + x.rating, 0) / this.reviews().length);

    protected readonly stars = computed(() => Math.round(this.average()));

    protected readonly text = computed(() => {
        const { count, stars } = getMessages(this.locale()).reviews;
        const total = this.reviews().length;

        return `${formatRating(this.average(), this.locale())} ${stars}, ${total} ${total === 1 ? count.one : count.other}`;
    });
}
