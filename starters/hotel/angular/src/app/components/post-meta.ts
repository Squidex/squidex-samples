import { Component, computed, input } from '@angular/core';
import type { PostSummary } from '../lib/content';
import { formatDate, getMessages, type Locale } from '../lib/i18n';

@Component({
    selector: 'p[appPostMeta]',
    template: `<span class="text-secondary">{{ category() }}</span
        >, <time [attr.datetime]="post().published">{{ date() }}</time>`,
    host: { class: 'text-base text-base-content/70' },
})
export class PostMeta {
    public readonly post = input.required<PostSummary>({ alias: 'appPostMeta' });

    public readonly locale = input.required<Locale>();

    protected readonly category = computed(() => getMessages(this.locale()).categories[this.post().category]);

    protected readonly date = computed(() => formatDate(this.post().published, this.locale()));
}
