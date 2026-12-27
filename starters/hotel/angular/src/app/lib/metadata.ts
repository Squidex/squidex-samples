import { inject, Injectable, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class Metadata {
    private readonly meta = inject(Meta);
    private readonly title = inject(Title);

    // Comes from the settings in Squidex. See app.ts.
    public readonly websiteName = signal('');

    public update(title: string, description = '') {
        this.title.setTitle(`${title} – ${this.websiteName()}`);
        this.meta.updateTag({ name: 'description', content: description });
    }
}
