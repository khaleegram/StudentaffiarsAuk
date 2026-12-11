<?php

namespace App\Policies;

use App\Models\{StudentRequest, User};

class StudentRequestPolicy
{
    public function view(User $u, StudentRequest $r): bool
    {
        return $u->isAdmin() || $r->user_id === $u->id;
    }

    public function respond(User $u, StudentRequest $r): bool
    {
        return $u->isAdmin();
    }
}
