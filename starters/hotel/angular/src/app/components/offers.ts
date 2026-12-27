import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { HotelSummary, Offer } from '../lib/content';
import { formatDate, getMessages, type Locale } from '../lib/i18n';

@Component({
    selector: 'ul[appOffers]',
    imports: [RouterLink],
    templateUrl: './offers.html',
    host: { class: 'grid gap-6 md:grid-cols-2' },
})
export class Offers {
    public readonly offers = input.required<Offer[]>({ alias: 'appOffers' });

    // The hotels are only shown in the list for all hotels.
    public readonly hotels = input<HotelSummary[]>([]);

    public readonly locale = input.required<Locale>();

    protected readonly messages = computed(() => getMessages(this.locale()).offers);

    protected readonly items = computed(() =>
        this.offers().map(offer => ({
            ...offer,
            hotels: this.hotels().filter(x => offer.hotels.includes(x.id)),
            until: offer.validTo && formatDate(offer.validTo, this.locale()),
        })),
    );
}
