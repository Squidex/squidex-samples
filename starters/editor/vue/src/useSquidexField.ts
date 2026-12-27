import { ref } from 'vue';

// The part of the editor SDK that is used here: https://docs.squidex.io/02-documentation/developer-guides/editors
declare class SquidexFormField {
    onDisabled(callback: (isDisabled: boolean) => void): void;
    onValueChanged(callback: (value: unknown) => void): void;
    touched(): void;
    valueChanged(value: unknown): void;
}

// The page only contains this editor, therefore one connection is enough.
const field = new SquidexFormField();

export function useSquidexField() {
    const isDisabled = ref(false);
    const value = ref('');

    field.onDisabled(newValue => {
        isDisabled.value = newValue;
    });

    // The value is null or undefined when the field is empty.
    field.onValueChanged(newValue => {
        value.value = typeof newValue === 'string' ? newValue : '';
    });

    const changeValue = (newValue: string) => {
        value.value = newValue;
        field.valueChanged(newValue);
    };

    const touch = () => {
        // Squidex shows validation errors after the field has been touched.
        field.touched();
    };

    return { changeValue, isDisabled, touch, value };
}
