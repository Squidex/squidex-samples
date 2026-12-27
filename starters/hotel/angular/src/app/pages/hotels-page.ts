import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HotelGrid } from '../components/hotel-grid';
import { getHotels } from '../lib/content';
import { formatPrice, getMessages, toLocale, type Amenity } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

const PRICES = [175, 200, 250];

@Component({
    selector: 'app-hotels-page',
    imports: [HotelGrid, RouterLink],
    templateUrl: './hotels-page.html',
})
export class HotelsPage {
    private readonly metadata = inject(Metadata);
    private readonly router = inject(Router);

    public readonly locale = input.required({ transform: toLocale });

    public readonly amenity = input<string>();

    public readonly maxPrice = input<string>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly amenities = computed(() => Object.entries(this.messages().amenities) as [Amenity, string][]);

    protected readonly prices = computed(() => PRICES.map(price => ({ price, label: formatPrice(price, this.locale()) })));

    protected readonly filters = computed(() => ({
        amenity: this.amenities().find(([key]) => key === this.amenity())?.[0],
        maxPrice: PRICES.find(x => String(x) === this.maxPrice()),
    }));

    protected readonly hotels = resource({
        params: () => ({ locale: this.locale(), filters: this.filters() }),
        loader: ({ params }) => getHotels(params.locale, params.filters),
    });

    constructor() {
        effect(() => {
            const { intro, title } = this.messages().hotels;

            this.metadata.update(title, intro);
        });
    }

    protected filter(event: Event, amenity: string, maxPrice: string) {
        event.preventDefault();

        this.router.navigate(['/', this.locale(), 'hotels'], { queryParams: { amenity, maxPrice } });
    }
}
