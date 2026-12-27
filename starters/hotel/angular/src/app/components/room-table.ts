import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Room } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';

@Component({
    selector: 'app-room-table',
    imports: [RouterLink],
    templateUrl: './room-table.html',
    host: { class: 'block overflow-x-auto' },
})
export class RoomTable {
    public readonly hotelSlug = input.required<string>();

    public readonly locale = input.required<Locale>();

    public readonly rooms = input.required<Room[]>();

    protected readonly messages = computed(() => getMessages(this.locale()).hotels);

    protected formatPrice(value: number) {
        return formatPrice(value, this.locale());
    }
}
