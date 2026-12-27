import { data, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import { PageView } from '../builder/PageView';
import { getPage } from '../lib/content';

export async function loadContentPage({ params }: LoaderFunctionArgs) {
    const page = await getPage(params.slug ?? 'home');

    if (!page) {
        throw data(null, { status: 404 });
    }

    return page;
}

export function ContentPage() {
    const { title, content, hotels } = useLoaderData<typeof loadContentPage>();

    return (
        <>
            <title>{`${title} – Quiet Hours`}</title>

            {content && <PageView layout={content.layout} hotels={hotels} />}
        </>
    );
}
