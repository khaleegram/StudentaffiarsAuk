<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Console\Command;

class CreateAdmin extends Command
{
    protected $signature = 'app:create-admin {email} {name}';

    protected $description = 'Create a Student Affairs administrator (prompts for password)';

    public function handle(): int
    {
        $password = $this->secret('Password (min 12 chars)');
        if (strlen((string) $password) < 12) {
            $this->error('Password too short.');

            return self::FAILURE;
        }
        User::create(['email' => $this->argument('email'), 'name' => $this->argument('name'), 'password' => $password, 'role' => Role::Admin]);
        $this->info('Administrator created.');

        return self::SUCCESS;
    }
}
