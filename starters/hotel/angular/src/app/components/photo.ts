import { computed, Directive, input } from '@angular/core';
import { getImageUrl } from '../lib/images';

@Directive({
    selector: 'img[appPhoto]',
    host: {
        class: 'w-full bg-base-200 object-cover',
        '[attr.loading]': 'eager() ? "eager" : "lazy"',
        '[attr.sizes]': 'sizes()',
        '[attr.src]': 'src()',
        '[attr.srcset]': 'srcset()',
    },
})
export class Photo {
    public readonly id = input<string | undefined>(undefined, { alias: 'appPhoto' });

    public readonly eager = input(false);

    public readonly sizes = input.required<string>();

    protected readonly src = computed(() => {
        const id = this.id();

        return id ? getImageUrl(id, 800) : null;
    });

    protected readonly srcset = computed(() => {
        const id = this.id();

        return id ? [400, 800, 1600].map(x => `${getImageUrl(id, x)} ${x}w`).join(', ') : null;
    });
}
