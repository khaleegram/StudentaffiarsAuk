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

    protected $fillable = ['name', 'email', 'password', 'role', 'student_id', 'phone'];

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
        return $this->memberships()->where('is_executive', true)
            ->where(fn ($q) => $q->whereNull('tenure_end')->orWhere('tenure_end', '>=', now()->toDateString()))
            ->pluck('association_id')->all();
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
