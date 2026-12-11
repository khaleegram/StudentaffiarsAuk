#!/bin/sh
# Container start-up: optional migrations, Laravel caches, a light background loop for the
# scheduler + queue (replaces a separate always-on worker / cron service), then the web server.
set -e

if [ "$RUN_MIGRATIONS" = "true" ]; then php artisan migrate --force; fi
php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan event:cache

if [ "$RUN_SCHEDULER" != "false" ]; then
  (
    while true; do
      php artisan schedule:run --no-interaction || true
      php artisan queue:work --stop-when-empty --max-time=50 --tries=3 --no-interaction || true
      sleep 60
    done
  ) &
fi

exec frankenphp php-server --root public/ --listen :${PORT:-8080}
