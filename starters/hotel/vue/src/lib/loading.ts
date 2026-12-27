import { shallowRef, watchEffect } from 'vue';

// Loads the content again when a property has been changed that is used by the function.
export function useContent<T>(load: () => Promise<T>) {
    const content = shallowRef<T>();
    const error = shallowRef<Error>();
    const isLoaded = shallowRef(false);

    watchEffect(async onCleanup => {
        let isOutdated = false;

        onCleanup(() => (isOutdated = true));

        try {
            const value = await load();

            if (!isOutdated) {
                content.value = value;
                error.value = undefined;
                isLoaded.value = true;
            }
        } catch (reason) {
            if (!isOutdated) {
                error.value = reason as Error;
            }
        }
    });

    return { content, error, isLoaded };
}
