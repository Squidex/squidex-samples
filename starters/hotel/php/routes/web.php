<?php

use App\Http\Controllers\EndpointController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PreviewController;
use App\Site;
use Illuminate\Support\Facades\Route;

Route::prefix('{locale}')->whereIn('locale', Site::LOCALES)->group(function () {
    Route::get('/', [PageController::class, 'content'])->middleware('cached:hotels,pages,posts');
    Route::get('/hotels', [PageController::class, 'hotels'])->middleware('cached:hotels,pages');
    Route::get('/hotels/{slug}', [PageController::class, 'hotel'])->middleware('cached:hotels,pages');
    Route::post('/hotels/{slug}', [PageController::class, 'requestBooking']);
    Route::get('/journal', [PageController::class, 'journal'])->middleware('cached:pages,posts');
    Route::get('/journal/rss.xml', [EndpointController::class, 'feed'])->middleware('cached:posts');
    Route::get('/journal/{slug}', [PageController::class, 'post'])->middleware('cached:authors,hotels,pages,posts');
    Route::get('/{slug}', [PageController::class, 'content'])->middleware('cached:hotels,pages,posts');
});

Route::get('/api/preview', [PreviewController::class, 'start']);
Route::get('/api/preview/exit', [PreviewController::class, 'exit']);
Route::get('/api/preview/live', [PreviewController::class, 'live']);
Route::post('/api/revalidate', [EndpointController::class, 'revalidate']);

Route::get('/editor/squidex.js', [EndpointController::class, 'editorSdk']);
Route::get('/sitemap.xml', [EndpointController::class, 'sitemap'])->middleware('cached:hotels,pages,posts');

Route::fallback([PageController::class, 'redirectToLocale']);
