<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class GroupDetail extends Model
{
    /** Pictures a leader can pick for a detail; the page maps each to an icon and a colour. */
    public const ICONS = ['book', 'clock', 'users', 'heart', 'idea', 'shield', 'pin', 'target', 'swap', 'phone', 'star', 'moon', 'mic', 'handshake'];

    protected $guarded = [];

    public function groupable(): MorphTo
    {
        return $this->morphTo();
    }
}
