import { Component, input } from '@angular/core';
import type { Publication } from './content';
import { Heading } from './heading';
import { Photo } from './photo';

@Component({
    selector: 'app-publications',
    imports: [Heading, Photo],
    templateUrl: './publications.html',
})
export class Publications {
    public readonly publications = input.required<Publication[]>();
}
