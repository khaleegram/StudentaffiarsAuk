<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class GroupDetail extends Model
{
    protected $guarded = [];

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }
}
