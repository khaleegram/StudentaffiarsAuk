<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class JoinQuestion extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['options' => 'array', 'required' => 'boolean'];
    }

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }
}
