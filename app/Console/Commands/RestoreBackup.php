<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class RestoreBackup extends Command
{
    protected $signature = 'app:backup-restore {path : e.g. backups/daily/2026-12-11.sql.gz.enc} {--out=restored.sql : where to write the decrypted SQL}';

    protected $description = 'Download and decrypt a backup into a .sql file you can load with mysql (use to test restores)';

    public function handle(): int
    {
        $blob = Storage::disk(config('backup.disk'))->get($this->argument('path'));
        $sql = $blob ? BackupDatabase::decrypt($blob, (string) config('backup.key')) : false;
        $sql = $sql !== false ? gzdecode($sql) : false;
        if ($sql === false) {
            $this->error('Could not read or decrypt that backup (wrong key or corrupted file).');

            return self::FAILURE;
        }
        file_put_contents($this->option('out'), $sql);
        $this->info("Restored SQL written to {$this->option('out')}. Load it into an EMPTY database: mysql -u... db < {$this->option('out')}");

        return self::SUCCESS;
    }
}
