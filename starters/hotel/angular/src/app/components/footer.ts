import { Component, computed, input } from '@angular/core';
import type { Settings } from '../lib/content';

@Component({
    selector: 'footer[appFooter]',
    template: `
        <div class="container-page grid gap-8 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
            <div class="sm:max-md:col-span-2">
                <p class="font-display text-xl">{{ settings().name }}</p>
                <p class="mt-2">{{ settings().footer }}</p>
                <p class="mt-2">Content by <a href="https://squidex.io" class="link">Squidex</a></p>
            </div>

            <address class="not-italic">
                <p class="whitespace-pre-line">{{ settings().address }}</p>

                @if (settings().email; as email) {
                    <a [href]="'mailto:' + email" class="link mt-2 block">{{ email }}</a>
                }
                @if (settings().phone; as phone) {
                    <a [href]="phoneUrl()" class="link link-hover block">{{ phone }}</a>
                }
            </address>

            <ul>
                @for (link of settings().links; track link.url) {
                    <li>
                        <a [href]="link.url" class="link link-hover">{{ link.label }}</a>
                    </li>
                }
            </ul>
        </div>
    `,
    host: { class: 'mt-16 bg-neutral py-10 text-neutral-content' },
})
export class Footer {
    public readonly settings = input.required<Settings>({ alias: 'appFooter' });

    protected readonly phoneUrl = computed(() => `tel:${this.settings().phone?.replace(/\s/g, '')}`);
}
