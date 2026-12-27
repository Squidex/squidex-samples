import { Routes } from '@angular/router';
import { ContentPage } from './pages/content-page';
import { DestinationPage } from './pages/destination-page';
import { DestinationsPage } from './pages/destinations-page';
import { HotelPage } from './pages/hotel-page';
import { HotelsPage } from './pages/hotels-page';
import { JournalPage } from './pages/journal-page';
import { PostPage } from './pages/post-page';
import { RoomPage } from './pages/room-page';

export const routes: Routes = [
    { path: ':locale', component: ContentPage },
    { path: ':locale/hotels', component: HotelsPage },
    { path: ':locale/hotels/:slug', component: HotelPage },
    { path: ':locale/hotels/:slug/rooms/:room', component: RoomPage },
    { path: ':locale/destinations', component: DestinationsPage },
    { path: ':locale/destinations/:slug', component: DestinationPage },
    { path: ':locale/journal', component: JournalPage },
    { path: ':locale/journal/:slug', component: PostPage },
    // The start page has its own address.
    { path: ':locale/home', redirectTo: ':locale' },
    { path: ':locale/:slug', component: ContentPage },
];
