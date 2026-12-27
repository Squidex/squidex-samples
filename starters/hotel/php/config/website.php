<?php

return [

    'url' => rtrim(env('SITE_URL', 'http://localhost:3000'), '/'),

    'preview_secret' => env('PREVIEW_SECRET', 'preview'),

    'revalidate_secret' => env('REVALIDATE_SECRET', 'revalidate'),

];
