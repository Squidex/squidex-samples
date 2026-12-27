import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class Metadata {
    private readonly meta = inject(Meta);
    private readonly title = inject(Title);

    public update(title: string, description = '') {
        this.title.setTitle(`${title} – Quiet Hours`);
        this.meta.updateTag({ name: 'description', content: description });
    }
}
