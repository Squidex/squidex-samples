<?php

return [

    'disks' => [

        // The website stores no files, therefore the routes for files are not needed.
        'local' => [
            'driver' => 'local',
            'root' => storage_path('app'),
        ],

    ],

];
