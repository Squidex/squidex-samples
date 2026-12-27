import { Component, effect, inject, resource } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { getProfile } from './content';
import { Experience } from './experience';
import { Footer } from './footer';
import { Header } from './header';
import { Projects } from './projects';
import { Publications } from './publications';

@Component({
    selector: 'app-root',
    imports: [Experience, Footer, Header, Projects, Publications],
    templateUrl: './app.html',
})
export class App {
    private readonly title = inject(Title);

    protected readonly profile = resource({ loader: () => getProfile() });

    constructor() {
        effect(() => {
            if (this.profile.hasValue()) {
                const { firstName, lastName } = this.profile.value().basics;

                this.title.setTitle(`${firstName} ${lastName}`);
            }
        });
    }
}
