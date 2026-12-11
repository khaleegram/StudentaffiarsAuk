# AUK Student Affairs (PWA)

Laravel 13 + Inertia + React + Tailwind, MySQL, Cloudflare R2, Paystack, Web Push. One app, four role-based interfaces.

## Local development
```
docker compose up -d mysql
cp .env.example .env && php artisan key:generate   # then set DB_* to match docker-compose.yml, UPLOAD_DISK=local
php artisan migrate --seed
npm install && npm run build   # or: npm run dev
php artisan serve
```
Demo logins (local only): `student@`, `leader@`, `coordinator@`, `admin@example.test`, password `password`.
Tests: `php artisan test`. Deployment: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
