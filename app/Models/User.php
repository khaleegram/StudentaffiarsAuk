<?php

namespace App\Models;

use App\Enums\Role;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'role', 'student_id', 'gender', 'phone'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_active' => 'boolean',
        ];
    }

    public function hasRole(Role ...$roles): bool
    {
        return in_array($this->role, $roles, true);
    }

    public function isAdmin(): bool
    {
        return $this->role === Role::Admin;
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(AssociationMembership::class);
    }

    /** Association ids where this user is a current executive. */
    public function executiveAssociationIds(): array
    {
        return $this->memberships()->where('is_executive', true)->where('status', 'active')
            ->where(fn ($q) => $q->whereNull('tenure_end')->orWhere('tenure_end', '>=', now()->toDateString()))
            ->pluck('association_id')->all();
    }

    public function clubMemberships(): HasMany
    {
        return $this->hasMany(ClubMembership::class);
    }

    /** Club ids where this user is a current executive. Managing a club means being one of its executives. */
    public function executiveClubIds(): array
    {
        return $this->clubMemberships()->where('is_executive', true)->where('status', 'active')
            ->where(fn ($q) => $q->whereNull('tenure_end')->orWhere('tenure_end', '>=', now()->toDateString()))
            ->pluck('club_id')->all();
    }

    /** Groups this user coordinates (external coordinators assigned by group leaders). */
    public function coordinatedGroups(): array
    {
        return ['associations' => Association::where('coordinator_id', $this->id)->pluck('id')->all(), 'clubs' => Club::where('coordinator_id', $this->id)->pluck('id')->all()];
    }

    public function isGroupExecutive(): bool
    {
        return $this->executiveAssociationIds() !== [] || $this->executiveClubIds() !== [];
    }

    /** May manage this association or club: admins, or one of its current executives. */
    /** Run a group day to day: leaders, its coordinator, leaders of a club's parent association, and Student Affairs. */
    public function canManageGroup(\Illuminate\Database\Eloquent\Model $group): bool
    {
        return $this->canLeadGroup($group) || ($group->coordinator_id !== null && $group->coordinator_id === $this->id);
    }

    /** Change who leads a group. Coordinators run a group but cannot change its leaders. */
    public function canLeadGroup(\Illuminate\Database\Eloquent\Model $group): bool
    {
        if ($this->isAdmin()) {
            return true;
        }
        if ($group instanceof Club) {
            return in_array($group->id, $this->executiveClubIds(), true)
                || ($group->association_id && in_array($group->association_id, $this->executiveAssociationIds(), true));
        }

        return in_array($group->id, $this->executiveAssociationIds(), true);
    }

    /** Students who lead a group become "leaders" so they get the leader tools; they go back when they lead nothing. */
    public function syncLeaderRole(): void
    {
        if ($this->isAdmin() || $this->hasRole(Role::Coordinator)) {
            return;
        }
        $leads = $this->isGroupExecutive();
        if ($leads && $this->role === Role::Student) {
            $this->forceFill(['role' => Role::Leader])->save();
        } elseif (! $leads && $this->role === Role::Leader) {
            $this->forceFill(['role' => Role::Student])->save();
        }
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function pushSubscriptions(): HasMany
    {
        return $this->hasMany(PushSubscription::class);
    }
}
