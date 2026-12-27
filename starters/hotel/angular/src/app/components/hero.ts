import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Section } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { Photo } from './photo';

@Component({
    selector: 'section[appHero]',
    imports: [Photo, RouterLink],
    templateUrl: './hero.html',
    host: { class: 'grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12' },
})
export class Hero {
    public readonly hero = input.required<Extract<Section, { schemaName: 'hero' }>>({ alias: 'appHero' });

    public readonly isFirst = input.required<boolean>();

    public readonly locale = input.required<Locale>();

    protected readonly localUrl = computed(() => {
        const url = this.hero().linkUrl;

        return url?.startsWith('/') ? `/${this.locale()}${url}` : undefined;
    });
}
