import { Component, input, signal } from '@angular/core';
import { requestBooking, type BookingState } from '../lib/booking';
import type { Locale, Messages } from '../lib/i18n';

@Component({
    selector: 'app-booking-form',
    templateUrl: './booking-form.html',
})
export class BookingForm {
    protected readonly fields: { name: keyof Messages['booking']['errors']; type: string; autocomplete?: string; max?: number }[] = [
        { name: 'name', type: 'text', autocomplete: 'name' },
        { name: 'email', type: 'email', autocomplete: 'email' },
        { name: 'arrival', type: 'date' },
        { name: 'departure', type: 'date' },
        { name: 'guests', type: 'number', max: 8 },
    ];

    public readonly hotelId = input.required<string>();

    public readonly locale = input.required<Locale>();

    public readonly messages = input.required<Messages['booking']>();

    public readonly roomId = input<string>();

    protected readonly isPending = signal(false);

    protected readonly state = signal<BookingState>({ status: 'initial', errors: [], values: {} });

    protected async submit(event: Event) {
        event.preventDefault();

        this.isPending.set(true);

        const target = { hotelId: this.hotelId(), roomId: this.roomId(), locale: this.locale() };

        this.state.set(await requestBooking(target, this.state(), new FormData(event.target as HTMLFormElement)));
        this.isPending.set(false);
    }
}
