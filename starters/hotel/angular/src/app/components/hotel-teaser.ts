import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { HotelSummary } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { Photo } from './photo';

@Component({
    selector: 'article[appHotelTeaser]',
    imports: [Photo, RouterLink],
    template: `
        <img [appPhoto]="hotel().photos[0]" alt="" sizes="11rem" class="h-full min-h-36 rounded-l-box" />

        <div class="py-5">
            <h3 class="text-2xl">
                <a [routerLink]="['/', locale(), 'hotels', hotel().slug]" class="after:absolute after:inset-0 group-hover:underline">{{
                    hotel().name
                }}</a>
            </h3>

            <p class="text-base-content/70">{{ hotel().place }}</p>
            <p class="mt-2 text-secondary">{{ messages().from }} {{ price() }} {{ messages().perNight }}</p>
        </div>
    `,
    host: {
        class: 'group relative grid max-w-[40rem] grid-cols-[7rem_1fr] items-center gap-5 rounded-box bg-base-200 pr-5 sm:grid-cols-[11rem_1fr] sm:gap-7',
        'data-testid': 'hotel',
    },
})
export class HotelTeaser {
    public readonly hotel = input.required<HotelSummary>({ alias: 'appHotelTeaser' });

    public readonly locale = input.required<Locale>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly price = computed(() => formatPrice(this.hotel().priceFrom, this.locale()));
}
