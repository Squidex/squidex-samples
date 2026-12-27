<?php

use App\Http\Controllers\DestinationController;
use App\Http\Controllers\EndpointController;
use App\Http\Controllers\HotelController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PreviewController;
use App\Site;
use Illuminate\Support\Facades\Route;

Route::prefix('{locale}')->whereIn('locale', Site::LOCALES)->group(function () {
    Route::get('/', [PageController::class, 'content'])->middleware('cached:hotels,offers,pages,posts,settings');
    Route::get('/destinations', [DestinationController::class, 'destinations'])->middleware('cached:destinations,pages,settings');
    Route::get('/destinations/{slug}', [DestinationController::class, 'destination'])->middleware('cached:destinations,hotels,pages,posts,settings');
    Route::get('/hotels', [HotelController::class, 'hotels'])->middleware('cached:amenities,hotels,pages,settings');
    Route::get('/hotels/{slug}', [HotelController::class, 'hotel'])->middleware('cached:amenities,destinations,hotels,offers,pages,reviews,rooms,settings');
    Route::post('/hotels/{slug}', [HotelController::class, 'submit']);
    Route::get('/hotels/{slug}/rooms/{room}', [HotelController::class, 'room'])->middleware('cached:hotels,pages,rooms,settings');
    Route::post('/hotels/{slug}/rooms/{room}', [HotelController::class, 'requestRoom']);
    Route::get('/journal', [PageController::class, 'journal'])->middleware('cached:pages,posts,settings');
    Route::get('/journal/rss.xml', [EndpointController::class, 'feed'])->middleware('cached:posts');
    Route::get('/journal/{slug}', [PageController::class, 'post'])->middleware('cached:authors,hotels,pages,posts,settings');
    Route::get('/{slug}', [PageController::class, 'content'])->middleware('cached:hotels,offers,pages,posts,settings');
});

Route::get('/api/preview', [PreviewController::class, 'start']);
Route::get('/api/preview/exit', [PreviewController::class, 'exit']);
Route::get('/api/preview/live', [PreviewController::class, 'live']);
Route::post('/api/revalidate', [EndpointController::class, 'revalidate']);

Route::get('/editor/squidex.js', [EndpointController::class, 'editorSdk']);
Route::get('/sitemap.xml', [EndpointController::class, 'sitemap'])->middleware('cached:destinations,hotels,pages,posts,rooms');

Route::fallback([PageController::class, 'redirectToLocale']);
