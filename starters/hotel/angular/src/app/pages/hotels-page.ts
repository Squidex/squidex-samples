import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HotelGrid } from '../components/hotel-grid';
import { getAmenities, getHotels } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';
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

    protected readonly amenities = resource({
        params: () => this.locale(),
        loader: async ({ params }) => (await getAmenities(params)).items,
    });

    protected readonly prices = computed(() => PRICES.map(price => ({ price, label: formatPrice(price, this.locale()) })));

    // The address contains the slug, but hotels reference the ID of the amenity.
    protected readonly filters = computed(() => ({
        amenityId: this.amenities.hasValue() ? this.amenities.value().find(x => x.slug === this.amenity())?.id : undefined,
        maxPrice: PRICES.find(x => String(x) === this.maxPrice()),
    }));

    protected readonly hotels = resource({
        params: () => (this.amenities.hasValue() ? { locale: this.locale(), filters: this.filters() } : undefined),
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
