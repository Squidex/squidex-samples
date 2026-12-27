import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../components/breadcrumb';
import { HotelGrid } from '../components/hotel-grid';
import { NotFound } from '../components/not-found';
import { Photo } from '../components/photo';
import { PostList } from '../components/post-list';
import { getDestination } from '../lib/destinations';
import { getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-destination-page',
    imports: [Breadcrumb, HotelGrid, NotFound, Photo, PostList, RouterLink],
    templateUrl: './destination-page.html',
})
export class DestinationPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly slug = input.required<string>();

    protected readonly messages = computed(() => getMessages(this.locale()).destinations);

    protected readonly destination = resource({
        params: () => ({ locale: this.locale(), slug: this.slug() }),
        loader: ({ params }) => getDestination(params.locale, params.slug),
    });

    protected readonly links = computed(() => {
        const url = `/${this.locale()}/destinations`;
        const path = this.destination.hasValue() ? this.destination.value().path : [];

        return [{ name: this.messages().title, url }, ...path.map(x => ({ name: x.name, url: `${url}/${x.slug}` }))];
    });

    constructor() {
        effect(() => {
            if (this.destination.hasValue()) {
                const { name, summary } = this.destination.value();

                this.metadata.update(name, summary);
            }
        });
    }
}
