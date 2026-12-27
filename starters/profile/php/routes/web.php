<?php

use App\ProfileService;
use Illuminate\Support\Facades\Route;

Route::get('/', fn (ProfileService $profile) => view('index', $profile->get()));
