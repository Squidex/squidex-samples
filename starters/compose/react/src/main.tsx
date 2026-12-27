import './styles.css';

import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { getMenu } from './lib/content';
import { ContentPage, loadContentPage } from './website/ContentPage';
import { ErrorPage } from './website/ErrorPage';
import { Layout } from './website/Layout';

const router = createBrowserRouter([
    {
        path: '/editor',
        // The website does not load the code of the page builder.
        lazy: async () => ({ Component: (await import('./builder/EditorPage')).EditorPage }),
        ErrorBoundary: ErrorPage,
        HydrateFallback: () => null,
    },
    {
        path: '/',
        loader: getMenu,
        Component: Layout,
        ErrorBoundary: ErrorPage,
        HydrateFallback: () => null,
        children: [
            {
                // Errors are shown inside of the layout.
                ErrorBoundary: ErrorPage,
                children: [
                    { index: true, loader: loadContentPage, Component: ContentPage },
                    { path: ':slug', loader: loadContentPage, Component: ContentPage },
                ],
            },
        ],
    },
]);

createRoot(document.getElementById('app')!).render(<RouterProvider router={router} />);
