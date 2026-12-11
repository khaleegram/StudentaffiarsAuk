<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class BackupDatabase extends Command
{
    protected $signature = 'app:backup-database';

    protected $description = 'Dump the database, compress, encrypt (AES-256-GCM) and upload to private storage with 7 daily / 4 weekly retention';

    public function handle(): int
    {
        $key = (string) config('backup.key');
        if (strlen($key) < 32) {
            $this->error('BACKUP_ENCRYPTION_KEY must be at least 32 characters.');

            return self::FAILURE;
        }

        $db = config('database.connections.'.config('database.default'));
        $dump = tempnam(sys_get_temp_dir(), 'dump');
        $process = new Process([
            config('backup.mysqldump'), '--single-transaction', '--quick', '--no-tablespaces', '--routines',
            "--host={$db['host']}", "--port={$db['port']}", "--user={$db['username']}", $db['database'],
        ], null, ['MYSQL_PWD' => $db['password']], null, 600);
        $process->run(fn ($type, $buffer) => $type === Process::OUT ? file_put_contents($dump, $buffer, FILE_APPEND) : null);

        if (! $process->isSuccessful() || filesize($dump) === 0) {
            @unlink($dump);
            $this->error('mysqldump failed: '.$process->getErrorOutput());

            return self::FAILURE;
        }

        $blob = self::encrypt(gzencode((string) file_get_contents($dump), 9), $key);
        @unlink($dump);

        $disk = Storage::disk(config('backup.disk'));
        $prefix = config('backup.prefix');
        $name = now()->format('Y-m-d').'.sql.gz.enc';
        $disk->put("{$prefix}/daily/{$name}", $blob);
        if (now()->isSunday()) {
            $disk->put("{$prefix}/weekly/{$name}", $blob);
        }

        $this->prune($disk, "{$prefix}/daily", (int) config('backup.keep_daily'));
        $this->prune($disk, "{$prefix}/weekly", (int) config('backup.keep_weekly'));
        $this->info("Backup stored: {$prefix}/daily/{$name} (".strlen($blob).' bytes)');

        return self::SUCCESS;
    }

    private function prune($disk, string $dir, int $keep): void
    {
        $files = collect($disk->files($dir))->sort()->values();
        $files->slice(0, max(0, $files->count() - $keep))->each(fn ($f) => $disk->delete($f));
    }

    /** Format: 12-byte nonce | 16-byte tag | ciphertext, key derived from the secret with SHA-256. */
    public static function encrypt(string $plain, string $secret): string
    {
        $nonce = random_bytes(12);
        $cipher = openssl_encrypt($plain, 'aes-256-gcm', hash('sha256', $secret, true), OPENSSL_RAW_DATA, $nonce, $tag);

        return $nonce.$tag.$cipher;
    }

    public static function decrypt(string $blob, string $secret): string|false
    {
        return openssl_decrypt(substr($blob, 28), 'aes-256-gcm', hash('sha256', $secret, true), OPENSSL_RAW_DATA, substr($blob, 0, 12), substr($blob, 12, 16));
    }
}
