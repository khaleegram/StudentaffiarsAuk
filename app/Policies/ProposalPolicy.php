<?php

namespace App\Policies;

use App\Models\{Proposal, User};

class ProposalPolicy
{
    public function view(User $u, Proposal $p): bool
    {
        return $u->isAdmin() || $p->submitted_by === $u->id || in_array($p->association_id, $u->executiveAssociationIds(), true);
    }

    public function review(User $u, Proposal $p): bool
    {
        return $u->isAdmin();
    }
}
