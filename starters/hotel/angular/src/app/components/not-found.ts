import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getMessages, type Locale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-not-found',
    imports: [RouterLink],
    template: `
        <h1 class="text-4xl md:text-5xl">{{ messages().title }}</h1>
        <p class="mt-4 text-xl">{{ messages().text }}</p>
        <a [routerLink]="['/', locale()]" class="btn btn-primary mt-8 text-base">{{ messages().link }}</a>
    `,
})
export class NotFound {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required<Locale>();

    protected readonly messages = computed(() => getMessages(this.locale()).notFound);

    constructor() {
        effect(() => {
            this.metadata.update(this.messages().title);
        });
    }
}
