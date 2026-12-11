<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\{Programme, User};

class ProgrammePolicy
{
    /** Create/edit programme records: admins, plus leaders who are executives of at least one association. */
    public function create(User $u): bool
    {
        return $u->isAdmin() || ($u->hasRole(Role::Leader) && $u->executiveAssociationIds() !== []);
    }

    /** Manage = edit, schedule sessions, see participants. */
    public function manage(User $u, Programme $p): bool
    {
        if ($u->isAdmin()) {
            return true;
        }
        if ($u->hasRole(Role::Coordinator) && $p->coordinator_id === $u->id) {
            return true;
        }

        return $u->hasRole(Role::Leader) && $p->association_id && in_array($p->association_id, $u->executiveAssociationIds(), true);
    }

    public function view(User $u, Programme $p): bool
    {
        if (in_array($p->status, ['open', 'closed'], true)) {
            return true;
        }

        return $this->manage($u, $p) || $p->registrations()->where('user_id', $u->id)->exists();
    }
}
