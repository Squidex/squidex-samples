import { Component, input } from '@angular/core';
import type { Section } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { Hero } from './hero';
import { HotelGrid } from './hotel-grid';
import { Offers } from './offers';
import { Photo } from './photo';
import { PhotoNotes } from './photo-notes';
import { PostList } from './post-list';
import { RichText } from './rich-text';

// Pages and posts consist of the same components, which editors can combine in any order.
@Component({
    selector: 'app-sections',
    imports: [Hero, HotelGrid, Offers, Photo, PhotoNotes, PostList, RichText],
    templateUrl: './sections.html',
    host: { class: 'grid gap-16 *:min-w-0 md:gap-24' },
})
export class Sections {
    public readonly locale = input.required<Locale>();

    public readonly sections = input.required<Section[]>();
}
