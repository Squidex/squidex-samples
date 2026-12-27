import { Component, computed, DOCUMENT, effect, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { getMenu } from './lib/content';
import { getMessages, toLocale } from './lib/i18n';

@Component({
    selector: 'app-root',
    imports: [RouterLink, RouterOutlet],
    templateUrl: './app.html',
})
export class App {
    private readonly document = inject(DOCUMENT);
    private readonly router = inject(Router);

    private readonly url = toSignal(
        this.router.events.pipe(
            filter(x => x instanceof NavigationEnd),
            map(x => x.urlAfterRedirects.split(/[?#]/)[0]),
        ),
        { initialValue: this.document.location.pathname },
    );

    protected readonly locale = computed(() => toLocale(this.url().split('/')[1]));

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly otherLocale = computed(() => (this.locale() === 'en' ? 'de' : 'en'));

    protected readonly otherUrl = computed(() => this.url().replace(/^\/\w+/, `/${this.otherLocale()}`));

    protected readonly menu = resource({ params: () => this.locale(), loader: ({ params }) => getMenu(params) });

    constructor() {
        effect(() => {
            this.document.documentElement.lang = this.locale();
        });
    }
}
