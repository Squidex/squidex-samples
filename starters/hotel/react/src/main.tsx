import './styles.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Layout, loadLayout } from './components/Layout';
import { redirectToLocale } from './lib/i18n';
import { ContentPage, loadContentPage } from './pages/ContentPage';
import { ErrorPage } from './pages/ErrorPage';
import { HotelPage, loadHotelPage } from './pages/HotelPage';
import { HotelsPage, loadHotelsPage } from './pages/HotelsPage';
import { JournalPage, loadJournalPage } from './pages/JournalPage';
import { loadPostPage, PostPage } from './pages/PostPage';

redirectToLocale();

const router = createBrowserRouter([
    {
        path: '/:locale',
        loader: loadLayout,
        Component: Layout,
        ErrorBoundary: ErrorPage,
        HydrateFallback: () => null,
        children: [
            {
                // Errors are shown inside of the layout.
                ErrorBoundary: ErrorPage,
                children: [
                    { index: true, loader: loadContentPage, Component: ContentPage },
                    { path: 'hotels', loader: loadHotelsPage, Component: HotelsPage },
                    { path: 'hotels/:slug', loader: loadHotelPage, Component: HotelPage },
                    { path: 'journal', loader: loadJournalPage, Component: JournalPage },
                    { path: 'journal/:slug', loader: loadPostPage, Component: PostPage },
                    { path: ':slug', loader: loadContentPage, Component: ContentPage },
                ],
            },
        ],
    },
]);

createRoot(document.getElementById('app')!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
