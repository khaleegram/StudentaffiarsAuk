<?php

use Illuminate\Support\Facades\Schedule;

// Railway Cron runs `schedule:run` every 5 minutes, so these fire at the next run after their time.
Schedule::command('app:backup-database')->dailyAt('02:00')->onOneServer();
Schedule::command('model:prune')->daily();
Schedule::command('queue:prune-batches')->daily();
