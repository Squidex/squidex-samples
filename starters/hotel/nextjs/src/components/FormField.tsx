import { useId } from 'react';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
    name: string;
    label: string;
    // Only set if the value is invalid.
    error?: string;
}

export function FormField({ name, label, error, ...attributes }: Props) {
    const errorId = useId();

    return (
        <label className='block'>
            <span className='mb-1 block'>{label}</span>

            <input
                name={name}
                required
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                className={`input input-lg w-full text-base ${error ? 'input-error' : ''}`}
                {...attributes}
            />

            {error && <FormError id={errorId} error={error} />}
        </label>
    );
}

export function FormError({ id, error }: { id?: string; error: string }) {
    return (
        <span id={id} className='mt-1 block text-base text-error'>
            {error}
        </span>
    );
}
