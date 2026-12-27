import { createContext, type ReactNode, useContext } from 'react';

// The dialogs are provided by Squidex and only available in the page builder.
export interface Dialogs {
    pickHotel: (callback: (id: string) => void) => void;
    pickPhoto: (callback: (id: string) => void) => void;
}

export const DialogsContext = createContext<Dialogs | null>(null);

interface PickerProps {
    value?: string;
    onChange: (value?: string) => void;
}

export function HotelPicker({ value, onChange }: PickerProps) {
    const dialogs = useContext(DialogsContext);

    return (
        <Picker label='Hotel' hasValue={!!value} onPick={() => dialogs?.pickHotel(onChange)} onRemove={() => onChange(undefined)}>
            Select hotel
        </Picker>
    );
}

export function PhotoPicker({ value, onChange }: PickerProps) {
    const dialogs = useContext(DialogsContext);

    return (
        <Picker label='Photo' hasValue={!!value} onPick={() => dialogs?.pickPhoto(onChange)} onRemove={() => onChange(undefined)}>
            Select photo
        </Picker>
    );
}

interface Props {
    children: ReactNode;
    hasValue: boolean;
    label: string;
    onPick: () => void;
    onRemove: () => void;
}

function Picker({ children, hasValue, label, onPick, onRemove }: Props) {
    return (
        <div>
            <div className='mb-2 text-sm font-semibold'>{label}</div>

            <div className='flex gap-2'>
                <button type='button' className='btn btn-outline btn-sm' onClick={onPick}>
                    {children}
                </button>
                {hasValue && (
                    <button type='button' className='btn btn-ghost btn-sm' onClick={onRemove}>
                        Remove
                    </button>
                )}
            </div>
        </div>
    );
}
