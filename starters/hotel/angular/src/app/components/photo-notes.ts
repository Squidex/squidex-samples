import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { PhotoNote } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { Photo } from './photo';

@Component({
    selector: 'section[appPhotoNotes]',
    imports: [Photo, RouterLink],
    templateUrl: './photo-notes.html',
    host: { 'data-testid': 'photo-notes' },
})
export class PhotoNotes {
    private readonly router = inject(Router);

    public readonly image = input<string>();

    public readonly locale = input.required<Locale>();

    public readonly notes = input.required<PhotoNote[]>({ alias: 'appPhotoNotes' });

    public readonly title = input<string>();

    protected getAnchor(index: number) {
        return `note-${this.image()?.substring(0, 8)}-${index + 1}`;
    }

    // Anchors need the full path, because they are relative to the base address of the website.
    protected getUrl(index: number) {
        return `${this.router.url.split('#')[0]}#${this.getAnchor(index)}`;
    }
}
