<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\{Programme, User};

class ProgrammePolicy
{
    /** Create programmes: admins, leaders who run an association or club, and coordinators assigned to one. */
    public function create(User $u): bool
    {
        if ($u->isAdmin()) {
            return true;
        }
        if ($u->hasRole(Role::Leader)) {
            return $u->isGroupExecutive();
        }

        return $u->hasRole(Role::Coordinator) && array_filter($u->coordinatedGroups()) !== [];
    }

    /** Manage = edit, schedule sessions, see participants. A club programme belongs to its club's leaders only. */
    public function manage(User $u, Programme $p): bool
    {
        if ($u->isAdmin()) {
            return true;
        }
        if ($u->hasRole(Role::Coordinator)) {
            $g = $u->coordinatedGroups();

            return $p->coordinator_id === $u->id || ($p->club_id && in_array($p->club_id, $g['clubs'], true)) || (! $p->club_id && $p->association_id && in_array($p->association_id, $g['associations'], true));
        }
        if (! $u->hasRole(Role::Leader)) {
            return false;
        }

        return $p->club_id
            ? in_array($p->club_id, $u->executiveClubIds(), true)
            : ($p->association_id && in_array($p->association_id, $u->executiveAssociationIds(), true));
    }

    public function view(User $u, Programme $p): bool
    {
        if (in_array($p->status, ['open', 'closed'], true)) {
            return true;
        }

        return $this->manage($u, $p) || $p->registrations()->where('user_id', $u->id)->exists();
    }
}
