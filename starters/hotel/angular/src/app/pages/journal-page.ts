import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PostList } from '../components/post-list';
import { getPosts, POSTS_PER_PAGE } from '../lib/content';
import { getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-journal-page',
    imports: [PostList, RouterLink],
    templateUrl: './journal-page.html',
})
export class JournalPage {
    private readonly metadata = inject(Metadata);
    private readonly router = inject(Router);

    public readonly locale = input.required({ transform: toLocale });

    public readonly category = input<string>();

    public readonly page = input<string>();

    public readonly search = input<string>();

    protected readonly messages = computed(() => getMessages(this.locale()).journal);

    protected readonly categories = computed(() => [
        { key: undefined, label: this.messages().all },
        ...Object.entries(getMessages(this.locale()).categories).map(([key, label]) => ({ key, label })),
    ]);

    protected readonly filters = computed(() => ({
        category: this.categories().find(x => x.key === this.category())?.key,
        page: Math.max(1, Math.floor(Number(this.page())) || 1),
        search: this.search()?.trim().substring(0, 100) ?? '',
    }));

    protected readonly posts = resource({
        params: () => ({ locale: this.locale(), filters: this.filters() }),
        loader: ({ params }) => getPosts(params.locale, params.filters),
    });

    protected readonly hasOlder = computed(() => this.posts.hasValue() && this.filters().page * POSTS_PER_PAGE < this.posts.value().total);

    constructor() {
        effect(() => {
            const { intro, title } = this.messages();

            this.metadata.update(title, intro);
        });
    }

    protected getQuery(category?: string, page = 1) {
        return { category, search: this.filters().search || undefined, page: page > 1 ? page : undefined };
    }

    protected find(event: Event, search: string) {
        event.preventDefault();

        this.router.navigate(['/', this.locale(), 'journal'], { queryParams: { category: this.filters().category, search } });
    }
}
