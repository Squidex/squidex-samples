import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DestinationTree } from '../components/destination-tree';
import { getDestinations } from '../lib/content';
import { getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-destinations-page',
    imports: [DestinationTree, RouterLink],
    template: `
        <h1 class="text-4xl md:text-5xl">{{ messages().title }}</h1>
        <p class="mt-4 text-xl">{{ messages().intro }}</p>

        @if (destinations.error(); as error) {
            <p role="alert">{{ error.message }}</p>
        } @else if (destinations.hasValue()) {
            <div class="mt-12 grid gap-12 md:grid-cols-2">
                @for (root of roots(); track root.id) {
                    <section>
                        <h2 class="text-3xl">
                            <a [routerLink]="['/', locale(), 'destinations', root.slug]" class="link link-hover">{{ root.name }}</a>
                        </h2>

                        <p class="mt-2">{{ root.summary }}</p>

                        <app-destination-tree
                            [parentId]="root.id"
                            [destinations]="destinations.value().items"
                            [locale]="locale()"
                            class="mt-4"
                        />
                    </section>
                }
            </div>
        }
    `,
})
export class DestinationsPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    protected readonly messages = computed(() => getMessages(this.locale()).destinations);

    protected readonly destinations = resource({
        params: () => this.locale(),
        loader: ({ params }) => getDestinations(params),
    });

    protected readonly roots = computed(() =>
        this.destinations.hasValue() ? this.destinations.value().items.filter(x => !x.parent?.length) : [],
    );

    constructor() {
        effect(() => {
            const { intro, title } = this.messages();

            this.metadata.update(title, intro);
        });
    }
}
