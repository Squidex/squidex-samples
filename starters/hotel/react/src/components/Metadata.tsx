import { useRouteLoaderData } from 'react-router';
import type { loadLayout } from './Layout';

export function Metadata({ title, description }: { title: string; description?: string }) {
    // Not available if the layout could not be loaded.
    const name = useRouteLoaderData<typeof loadLayout>('layout')?.settings.name;

    return (
        <>
            <title>{name ? `${title} – ${name}` : title}</title>

            {description && <meta name='description' content={description} />}
        </>
    );
}
