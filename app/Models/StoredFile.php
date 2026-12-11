<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class StoredFile extends Model
{
    protected $table = 'stored_files';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_public' => 'boolean'];
    }

    public function attachable(): MorphTo
    {
        return $this->morphTo();
    }
}
