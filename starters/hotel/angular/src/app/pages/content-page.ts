import { Component, effect, inject, input, resource } from '@angular/core';
import { NotFound } from '../components/not-found';
import { Sections } from '../components/sections';
import { getPage } from '../lib/graphql';
import { toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-content-page',
    imports: [NotFound, Sections],
    template: `
        @if (page.error(); as error) {
            <p role="alert">{{ error.message }}</p>
        } @else if (page.hasValue()) {
            @if (page.value().slug !== 'home') {
                <h1 class="mb-10 text-4xl md:text-5xl">{{ page.value().title }}</h1>
            }

            <app-sections [sections]="page.value().sections" [locale]="locale()" />
        } @else if (page.status() === 'resolved') {
            <app-not-found [locale]="locale()" />
        }
    `,
})
export class ContentPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly slug = input<string>();

    protected readonly page = resource({
        params: () => ({ locale: this.locale(), slug: this.slug() ?? 'home' }),
        loader: ({ params }) => getPage(params.locale, params.slug),
    });

    constructor() {
        effect(() => {
            if (this.page.hasValue()) {
                const { description, title } = this.page.value();

                this.metadata.update(title, description);
            }
        });
    }
}
