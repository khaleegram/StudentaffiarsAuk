# ---- Frontend build ----
FROM node:22-alpine AS assets
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY vite.config.js ./
COPY resources ./resources
COPY public ./public
RUN npm run build

# ---- Production image ----
FROM dunglas/frankenphp:1-php8.4 AS app
RUN install-php-extensions pdo_mysql pcntl opcache intl zip gd bcmath \
 && apt-get update && apt-get install -y --no-install-recommends default-mysql-client && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction
COPY . .
COPY --from=assets /app/public/build ./public/build
RUN composer install --no-dev --optimize-autoloader --no-interaction \
 && mkdir -p storage/framework/{cache,sessions,views} bootstrap/cache \
 && chmod -R ug+rwX storage bootstrap/cache
ENV SERVER_NAME=":${PORT:-8080}" APP_ENV=production APP_DEBUG=false
EXPOSE 8080
# Config/route/view caching happens at start-up so Railway env vars are available.
CMD ["sh", "-c", "if [ \"$RUN_MIGRATIONS\" = \"true\" ]; then php artisan migrate --force; fi && php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan event:cache && exec frankenphp php-server --root public/ --listen :${PORT:-8080}"]
