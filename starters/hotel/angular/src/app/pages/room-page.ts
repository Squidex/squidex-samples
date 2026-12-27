import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { BookingForm } from '../components/booking-form';
import { Breadcrumb } from '../components/breadcrumb';
import { NotFound } from '../components/not-found';
import { Photo } from '../components/photo';
import { RichText } from '../components/rich-text';
import { RoomTable } from '../components/room-table';
import { getRoomDetails } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-room-page',
    imports: [BookingForm, Breadcrumb, NotFound, Photo, RichText, RoomTable],
    templateUrl: './room-page.html',
})
export class RoomPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly room = input.required<string>();

    public readonly slug = input.required<string>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly details = resource({
        params: () => ({ locale: this.locale(), slug: this.slug(), room: this.room() }),
        loader: ({ params }) => getRoomDetails(params.locale, params.slug, params.room),
    });

    protected readonly links = computed(() => {
        const url = `/${this.locale()}/hotels`;
        const hotelName = this.details.hasValue() ? this.details.value().hotel.name : '';

        return [
            { name: this.messages().hotels.title, url },
            { name: hotelName, url: `${url}/${this.slug()}` },
        ];
    });

    protected readonly price = computed(() => (this.details.hasValue() ? formatPrice(this.details.value().room.price, this.locale()) : ''));

    constructor() {
        effect(() => {
            if (this.details.hasValue()) {
                const { hotel, room } = this.details.value();

                this.metadata.update(`${room.name}, ${hotel.name}`, hotel.summary);
            }
        });
    }
}
