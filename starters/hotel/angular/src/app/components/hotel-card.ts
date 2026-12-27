import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { HotelSummary } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { Photo } from './photo';

@Component({
    selector: 'article[appHotelCard]',
    imports: [Photo, RouterLink],
    template: `
        <div class="overflow-hidden rounded-box">
            <img
                [appPhoto]="hotel().photos[0]"
                alt=""
                sizes="(min-width: 768px) 33vw, 100vw"
                class="aspect-4/5 transition-transform duration-700 motion-safe:group-hover:scale-103"
            />
        </div>

        <h3 class="mt-4 text-2xl">
            <a [routerLink]="['/', locale(), 'hotels', hotel().slug]" class="after:absolute after:inset-0">{{ hotel().name }}</a>
        </h3>

        <p class="text-base-content/70">{{ hotel().place }}</p>
        <p class="mt-2">{{ hotel().summary }}</p>
        <p class="mt-2 text-secondary">{{ messages().from }} {{ price() }} {{ messages().perNight }}</p>
    `,
    host: { class: 'group relative', 'data-testid': 'hotel' },
})
export class HotelCard {
    public readonly hotel = input.required<HotelSummary>({ alias: 'appHotelCard' });

    public readonly locale = input.required<Locale>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly price = computed(() => formatPrice(this.hotel().priceFrom, this.locale()));
}
