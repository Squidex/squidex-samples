import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { App } from './app/app';
import { redirectToLocale } from './app/lib/i18n';
import { routes } from './app/routes';

redirectToLocale();

bootstrapApplication(App, {
    providers: [provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }))],
}).catch(error => console.error(error));
