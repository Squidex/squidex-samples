import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PostSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { Photo } from './photo';
import { PostMeta } from './post-meta';

@Component({
    selector: 'app-post-list',
    imports: [Photo, PostMeta, RouterLink],
    templateUrl: './post-list.html',
    host: { class: 'block border-b border-base-300' },
})
export class PostList {
    public readonly posts = input.required<PostSummary[]>();

    public readonly locale = input.required<Locale>();
}
