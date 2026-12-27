import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { NotFound } from '../components/not-found';
import { Photo } from '../components/photo';
import { PostList } from '../components/post-list';
import { PostMeta } from '../components/post-meta';
import { Sections } from '../components/sections';
import { getPost } from '../lib/graphql';
import { getMessages, toLocale } from '../lib/i18n';
import { Metadata } from '../lib/metadata';

@Component({
    selector: 'app-post-page',
    imports: [NotFound, Photo, PostList, PostMeta, Sections],
    templateUrl: './post-page.html',
})
export class PostPage {
    private readonly metadata = inject(Metadata);

    public readonly locale = input.required({ transform: toLocale });

    public readonly slug = input.required<string>();

    protected readonly messages = computed(() => getMessages(this.locale()));

    protected readonly post = resource({
        params: () => ({ locale: this.locale(), slug: this.slug() }),
        loader: ({ params }) => getPost(params.locale, params.slug),
    });

    constructor() {
        effect(() => {
            if (this.post.hasValue()) {
                const { summary, title } = this.post.value();

                this.metadata.update(title, summary);
            }
        });
    }
}
