import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingForm } from '../components/booking-form';
import { NotFound } from '../components/not-found';
import { Offers } from '../components/offers';
import { Photo } from '../components/photo';
import { Rating } from '../components/rating';
import { Reviews } from '../components/reviews';
import { RichText } from '../components/rich-text';
import { RoomTable } from '../components/room-table';
import { getHotelDetails } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-hotel-page',
    imports: [BookingForm, NotFound, Offers, Photo, Rating, Reviews, RichText, RoomTable, RouterLink],
    templateUrl: './hotel-page.html',
})
export class HotelPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly slug = input.required<string>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly details = resource({
        params: () => ({ locale: this.locale(), slug: this.slug() }),
        loader: ({ params }) => getHotelDetails(params.locale, params.slug),
    });

    constructor() {
        effect(() => {
            if (this.details.hasValue()) {
                const { name, summary } = this.details.value().hotel;

                this.metadata.update(name, summary);
            }
        });
    }

    protected formatPrice(value: number) {
        return formatPrice(value, this.locale());
    }
}
