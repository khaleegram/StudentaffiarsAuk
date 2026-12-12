<?php

namespace App\Models;

use App\Models\Concerns\IsGroup;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Association extends Model
{
    use IsGroup;

    public const TYPES = ['union' => 'Students union', 'faculty' => 'Faculty association', 'department' => 'Departmental association', 'cultural' => 'Cultural or state association', 'professional' => 'Professional body', 'general' => 'General'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['tools' => 'array'];
    }

    public function clubs(): HasMany
    {
        return $this->hasMany(Club::class);
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(AssociationMembership::class);
    }

    public function programmes(): HasMany
    {
        return $this->hasMany(Programme::class);
    }
}
