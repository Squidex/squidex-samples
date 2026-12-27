import { DestroyRef, inject, Injectable, signal } from '@angular/core';

// The part of the editor SDK that is used here: https://docs.squidex.io/02-documentation/developer-guides/editors
declare class SquidexFormField {
    clean(): void;
    onDisabled(callback: (isDisabled: boolean) => void): void;
    onValueChanged(callback: (value: unknown) => void): void;
    touched(): void;
    valueChanged(value: unknown): void;
}

@Injectable({ providedIn: 'root' })
export class SquidexField {
    private readonly field = new SquidexFormField();

    readonly isDisabled = signal(false);

    readonly value = signal('');

    constructor() {
        this.field.onDisabled(isDisabled => this.isDisabled.set(isDisabled));

        // The value is null or undefined when the field is empty.
        this.field.onValueChanged(value => this.value.set(typeof value === 'string' ? value : ''));

        inject(DestroyRef).onDestroy(() => this.field.clean());
    }

    changeValue(value: string) {
        this.value.set(value);
        this.field.valueChanged(value);
    }

    touch() {
        // Squidex shows validation errors after the field has been touched.
        this.field.touched();
    }
}
