import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { BookingForm } from '../components/booking-form';
import { NotFound } from '../components/not-found';
import { Photo } from '../components/photo';
import { RichText } from '../components/rich-text';
import { getHotel } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-hotel-page',
    imports: [BookingForm, NotFound, Photo, RichText],
    templateUrl: './hotel-page.html',
})
export class HotelPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly slug = input.required<string>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly hotel = resource({
        params: () => ({ locale: this.locale(), slug: this.slug() }),
        loader: ({ params }) => getHotel(params.locale, params.slug),
    });

    constructor() {
        effect(() => {
            if (this.hotel.hasValue()) {
                const { name, summary } = this.hotel.value();

                this.metadata.update(name, summary);
            }
        });
    }

    protected formatPrice(value: number) {
        return formatPrice(value, this.locale());
    }
}
