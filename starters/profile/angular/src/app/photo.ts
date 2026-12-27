import { computed, Directive, input } from '@angular/core';
import { environment } from '../environments/environment';

@Directive({
    selector: 'img[appPhoto]',
    host: {
        class: 'object-cover',
        '[attr.height]': 'height()',
        '[attr.src]': 'urls()[0]',
        '[attr.srcset]': 'srcset()',
        '[attr.width]': 'width()',
    },
})
export class Photo {
    public readonly ids = input<string[] | undefined>(undefined, { alias: 'appPhoto' });

    public readonly height = input.required<number>();

    public readonly mode = input<'Crop' | 'Pad'>('Crop');

    public readonly width = input.required<number>();

    protected readonly urls = computed(() => {
        const id = this.ids()?.[0];

        if (!id) {
            return ['/images/placeholder.jpg'];
        }

        const path = `${environment.squidexUrl}/api/assets/${environment.squidexAppName}/${id}`;

        return [1, 2].map(x => `${path}?width=${this.width() * x}&height=${this.height() * x}&mode=${this.mode()}&auto=true`);
    });

    protected readonly srcset = computed(() => {
        const [url, urlLarge] = this.urls();

        return urlLarge ? `${url}, ${urlLarge} 2x` : null;
    });
}
