import { Component, computed, input } from '@angular/core';
import type { HotelSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { getTextParts } from '../lib/richtext';
import { HotelTeaser } from './hotel-teaser';

@Component({
    selector: 'app-rich-text',
    imports: [HotelTeaser],
    template: `
        @for (part of parts(); track $index) {
            @if (part.hotel) {
                <article [appHotelTeaser]="part.hotel" [locale]="locale()"></article>
            } @else {
                <div class="prose prose-lg max-w-[65ch] prose-headings:font-normal *:first:mt-0 *:last:mb-0" [innerHTML]="part.html"></div>
            }
        }
    `,
    host: { class: 'grid gap-8 *:min-w-0' },
})
export class RichText {
    public readonly html = input.required<string>();

    public readonly hotels = input<HotelSummary[]>([]);

    public readonly locale = input.required<Locale>();

    protected readonly parts = computed(() => getTextParts(this.html(), this.hotels(), this.locale()));
}
