import { Component, computed, input } from '@angular/core';
import type { Basics } from './content';
import { Photo } from './photo';

@Component({
    selector: 'app-header',
    imports: [Photo],
    templateUrl: './header.html',
})
export class Header {
    public readonly basics = input.required<Basics>();

    protected readonly links = computed(() => {
        const basics = this.basics();

        return [
            { name: 'Github', url: basics.githubLink, icon: 'social-github' },
            { name: 'Twitter', url: basics.twitterLink, icon: 'social-twitter' },
            { name: 'LinkedIn', url: basics.linkedInLink, icon: 'social-linkedin' },
            { name: 'Blog', url: basics.blogLink, icon: 'social-blog' },
        ].filter(x => x.url);
    });
}
