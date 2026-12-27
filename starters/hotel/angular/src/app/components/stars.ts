import { Component, input } from '@angular/core';

@Component({
    selector: 'app-stars',
    template: `
        @for (x of [1, 2, 3, 4, 5]; track x) {
            <span [class]="x > value() ? 'bg-base-300' : 'bg-warning'" class="mask size-4 mask-star-2"></span>
        }
    `,
    host: {
        class: 'flex gap-0.5',
        '[attr.role]': 'label() ? "img" : null',
        '[attr.aria-label]': 'label()',
        '[attr.aria-hidden]': '!label()',
    },
})
export class Stars {
    public readonly label = input<string>();

    public readonly value = input.required<number>();
}
