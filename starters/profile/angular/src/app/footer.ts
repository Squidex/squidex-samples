import { Component, input } from '@angular/core';
import type { Basics } from './content';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.html',
})
export class Footer {
    public readonly basics = input.required<Basics>();
}
