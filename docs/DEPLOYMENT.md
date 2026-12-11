# Deployment guide (Railway + Cloudflare R2)

## 1. Railway services (existing Hobby workspace)
1. **MySQL**: add Railway's MySQL service with a volume. The app connects over the private network:
   `DB_HOST=${{MySQL.MYSQLHOST}}`, `DB_PORT=${{MySQL.MYSQLPORT}}`, `DB_DATABASE=${{MySQL.MYSQLDATABASE}}`, `DB_USERNAME=${{MySQL.MYSQLUSER}}`, `DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}`.
2. **App service**: deploy from GitHub using `railway.json` (Dockerfile build, `php artisan migrate --force` as pre-deploy command, `/up` health check, 1 replica).
3. **Cron service** (same repo): set its config path to `railway.cron.json`. It runs every 5 minutes: `schedule:run` then `queue:work --stop-when-empty`. This is what sends queued push notifications and the nightly backup. Same variables as the app service.

## 2. Environment variables (Railway → Variables)
`APP_KEY` (`php artisan key:generate --show`), `APP_URL=https://studentaffairs.auk.edu.ng`, `APP_ENV=production`, `APP_DEBUG=false`,
`SESSION_SECURE_COOKIE=true`, `SESSION_DRIVER=database`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `LOG_CHANNEL=stderr`,
`UPLOAD_DISK=r2`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`,
`VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` (`php artisan app:vapid`), `PAYSTACK_SECRET_KEY`,
`BACKUP_DISK=r2`, `BACKUP_ENCRYPTION_KEY` (32+ random chars; **also keep a copy outside Railway**, backups are unreadable without it).

First admin: `railway run php artisan app:create-admin you@auk.edu.ng "Your Name"`.

## 3. Cloudflare R2
One Standard bucket. Everything is private; the app hands out 5-minute signed URLs (public banners/logos are also served through the app). CORS for the app domain:
```json
[{"AllowedOrigins":["https://studentaffairs.auk.edu.ng"],"AllowedMethods":["GET","PUT","POST","HEAD"],"AllowedHeaders":["*"],"ExposeHeaders":["ETag"],"MaxAgeSeconds":3600}]
```
Prefixes used: `public/…` (banners, logos), `private/…` (proposal documents), `backups/daily|weekly/…` (encrypted DB dumps).

## 4. Paystack
Set the webhook URL to `https://studentaffairs.auk.edu.ng/webhooks/paystack`. The app verifies the signature, then re-verifies the transaction with Paystack before confirming anything.

## 5. Domain
Ask AUK ICT for a CNAME `studentaffairs.auk.edu.ng` → the Railway-provided target, then add the custom domain in Railway (HTTPS is automatic).

## 6. Backups and restore test (do this once before launch, then quarterly)
- Backups: daily 02:00 → `backups/daily/YYYY-MM-DD.sql.gz.enc`, Sundays also → `weekly/`. Keeps 7 daily + 4 weekly.
- Run now: `php artisan app:backup-database`
- Restore test: `php artisan app:backup-restore backups/daily/<date>.sql.gz.enc --out=restored.sql`, then load `restored.sql` into an **empty scratch database** and check row counts.

## 7. Push notifications checklist
Android Chrome: works in browser or installed. **iPhone: the user must Add to Home Screen first**, open from the icon, then tap "Turn on alerts" (Profile or Alerts tab). Test on a real iPhone before launch. The Alerts tab always holds every notification.

## 8. After launch
Watch Railway's usage page for a week; the app, MySQL and cron share the $5 allowance.
