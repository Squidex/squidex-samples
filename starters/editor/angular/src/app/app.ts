import { Component, inject } from '@angular/core';
import { SquidexField } from './squidex-field';

@Component({
    selector: 'app-root',
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App {
    protected readonly field = inject(SquidexField);
}
