import { Routes } from '@angular/router';
import { ContentPage } from './pages/content-page';
import { HotelPage } from './pages/hotel-page';
import { HotelsPage } from './pages/hotels-page';
import { JournalPage } from './pages/journal-page';
import { PostPage } from './pages/post-page';

export const routes: Routes = [
    { path: ':locale', component: ContentPage },
    { path: ':locale/hotels', component: HotelsPage },
    { path: ':locale/hotels/:slug', component: HotelPage },
    { path: ':locale/journal', component: JournalPage },
    { path: ':locale/journal/:slug', component: PostPage },
    // The start page has its own address.
    { path: ':locale/home', redirectTo: ':locale' },
    { path: ':locale/:slug', component: ContentPage },
];
