import { Component, computed, DOCUMENT, effect, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Footer } from './components/footer';
import { getMenu, getSettings } from './lib/content';
import { getMessages, toLocale, type Locale } from './lib/i18n';
import { getImageUrl } from './lib/images';
import { Metadata } from './lib/metadata';

@Component({
    selector: 'app-root',
    imports: [Footer, RouterLink, RouterOutlet],
    templateUrl: './app.html',
})
export class App {
    private readonly document = inject(DOCUMENT);
    private readonly metadata = inject(Metadata);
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

    protected readonly layout = resource({ params: () => this.locale(), loader: ({ params }) => this.loadLayout(params) });

    protected readonly logoUrl = computed(() => {
        const logo = this.layout.hasValue() ? this.layout.value().settings.logo?.[0] : undefined;

        return logo && getImageUrl(logo, 80);
    });

    constructor() {
        effect(() => {
            this.document.documentElement.lang = this.locale();
        });
    }

    private async loadLayout(locale: Locale) {
        const [menu, settings] = await Promise.all([getMenu(locale), getSettings(locale)]);

        this.metadata.websiteName.set(settings.name);

        return { menu, settings };
    }
}
