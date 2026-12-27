<?php

return [

    // The website does not use the cache, but the default of Laravel requires a database.
    'default' => env('CACHE_STORE', 'file'),

];
