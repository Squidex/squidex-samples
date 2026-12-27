import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'nav[appBreadcrumb]',
    imports: [RouterLink],
    template: `
        <ol>
            @for (link of links(); track link.url) {
                <li>
                    <a [routerLink]="link.url">{{ link.name }}</a>
                </li>
            }
        </ol>
    `,
    host: { class: 'breadcrumbs mb-6 py-0 text-base', '[attr.aria-label]': 'label()' },
})
export class Breadcrumb {
    public readonly links = input.required<{ name: string; url: string }[]>({ alias: 'appBreadcrumb' });

    public readonly label = input.required<string>();
}
