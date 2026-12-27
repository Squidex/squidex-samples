import { useSquidexField } from './useSquidexField';

export function App() {
    const { changeValue, isDisabled, touch, value } = useSquidexField();

    return (
        <>
            <input
                aria-label='Value'
                disabled={isDisabled}
                value={value}
                onBlur={touch}
                onChange={event => changeValue(event.target.value)}
            />

            <p>{value.length} characters</p>
        </>
    );
}
