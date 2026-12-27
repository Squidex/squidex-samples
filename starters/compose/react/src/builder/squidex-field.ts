import { useEffect, useState } from 'react';
import type { PageContent } from '../lib/content';
import { SQUIDEX_URL } from '../lib/squidex';

// The part of the editor SDK that is used here: https://docs.squidex.io/02-documentation/developer-guides/editors
export interface SquidexField {
    clean: () => void;
    onDisabled: (callback: (isDisabled: boolean) => void) => void;
    onFullscreen: (callback: (isFullscreen: boolean) => void) => void;
    onInit: (callback: () => void) => void;
    onValueChanged: (callback: (value: PageContent | null) => void) => void;
    pickAssets: (callback: (assets: { id: string }[]) => void) => void;
    pickContents: (schemas: string[], callback: (contents: { id: string }[]) => void) => void;
    toggleFullscreen: () => void;
    valueChanged: (value: PageContent) => void;
}

declare global {
    interface Window {
        SquidexFormField?: new () => SquidexField;
    }
}

export function useSquidexField() {
    const [field, setField] = useState<SquidexField>();
    const [isDisabled, setIsDisabled] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [value, setValue] = useState<PageContent | null>(null);

    useEffect(() => {
        let created: SquidexField | undefined;
        let isActive = true;

        void loadSdk().then(() => {
            if (!isActive || !window.SquidexFormField) {
                return;
            }

            created = new window.SquidexFormField();
            created.onDisabled(setIsDisabled);
            created.onFullscreen(setIsFullscreen);
            created.onInit(() => setIsReady(true));
            created.onValueChanged(setValue);

            setField(created);
        });

        return () => {
            isActive = false;
            created?.clean();
        };
    }, []);

    const changeValue = (newValue: PageContent) => {
        setValue(newValue);
        field?.valueChanged(newValue);
    };

    return { changeValue, field, isDisabled, isFullscreen, isReady, value };
}

let sdk: Promise<void> | undefined;

function loadSdk() {
    sdk ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');

        script.src = `${SQUIDEX_URL}/scripts/editor-sdk.js`;
        script.onerror = reject;
        script.onload = () => resolve();

        document.head.append(script);
    });

    return sdk;
}
