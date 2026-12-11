<?php

return [
    'disk' => env('BACKUP_DISK', 'r2'),
    'prefix' => 'backups', // private area of the bucket; never publicly served
    'keep_daily' => 7,
    'keep_weekly' => 4,
    // 32+ character secret. Without it backups cannot be decrypted: store it somewhere safe outside Railway too.
    'key' => env('BACKUP_ENCRYPTION_KEY'),
    'mysqldump' => env('MYSQLDUMP_BINARY', 'mysqldump'),
];
