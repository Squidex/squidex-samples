import { Component, input } from '@angular/core';
import type { HotelSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { HotelCard } from './hotel-card';

@Component({
    selector: 'app-hotel-grid',
    imports: [HotelCard],
    template: `
        @for (hotel of hotels(); track hotel.id) {
            <article [appHotelCard]="hotel" [locale]="locale()"></article>
        }
    `,
    host: { class: 'grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3' },
})
export class HotelGrid {
    public readonly hotels = input.required<HotelSummary[]>();

    public readonly locale = input.required<Locale>();
}
