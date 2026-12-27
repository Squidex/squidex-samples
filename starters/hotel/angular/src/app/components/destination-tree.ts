import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { DestinationSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';

@Component({
    selector: 'app-destination-tree',
    imports: [RouterLink],
    template: `
        @if (children().length > 0) {
            <ul class="border-l border-base-300 pl-5">
                @for (child of children(); track child.id) {
                    <li class="py-1">
                        <a [routerLink]="['/', locale(), 'destinations', child.slug]" class="link link-hover">{{ child.name }}</a>

                        <app-destination-tree [parentId]="child.id" [destinations]="destinations()" [locale]="locale()" />
                    </li>
                }
            </ul>
        }
    `,
    host: { class: 'block' },
})
export class DestinationTree {
    public readonly destinations = input.required<DestinationSummary[]>();

    public readonly locale = input.required<Locale>();

    public readonly parentId = input.required<string>();

    protected readonly children = computed(() => this.destinations().filter(x => x.parent?.includes(this.parentId())));
}
