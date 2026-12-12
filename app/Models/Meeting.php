<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\{BelongsTo, HasMany};

class Meeting extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['date' => 'immutable_date'];
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(MeetingSchedule::class, 'meeting_schedule_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }
}
