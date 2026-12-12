<?php

namespace App\Services;

use App\Models\{Association, Club, User};
use App\Notifications\GenericNotification;
use Illuminate\Database\Eloquent\Model;

/** Helpers shared by the group (association and club) controllers. */
class GroupService
{
    public const POSITIONS = ['President', 'Vice President', 'General Secretary', 'Assistant Secretary', 'Treasurer', 'Financial Secretary', 'Public Relations Officer', 'Welfare Director', 'Social Director', 'Sports Director', 'Chairperson', 'Other'];

    /** URL segment => model. */
    public static function resolve(string $kind, int|string $id): Association|Club
    {
        $model = match ($kind) {
            'associations' => Association::class,
            'clubs' => Club::class,
            default => abort(404),
        };

        return $model::findOrFail($id);
    }

    public static function segment(Model $g): string
    {
        return $g instanceof Club ? 'clubs' : 'associations';
    }

    public static function url(Model $g): string
    {
        return '/groups/'.self::segment($g).'/'.$g->id;
    }

    /** Tell every current executive of a group. */
    public static function notifyExecutives(Model $g, string $title, string $body, ?string $url = null): void
    {
        $ids = $g->memberships()->where('is_executive', true)->where('status', 'active')->pluck('user_id');
        User::whereIn('id', $ids)->get()->each->notify(new GenericNotification($title, $body, $url ?? self::url($g).'/members'));
    }

    public static function notifyAdmins(string $title, string $body, string $url): void
    {
        User::where('role', 'admin')->where('is_active', true)->get()->each->notify(new GenericNotification($title, $body, $url));
    }

    public static function memberCount(Model $g): int
    {
        return $g->memberships()->where('status', 'active')->count();
    }

    /** Make someone a current executive with a position (creating or promoting their membership). */
    public static function makeExecutive(Model $g, User $u, string $position): void
    {
        $g->memberships()->updateOrCreate(
            ['user_id' => $u->id, ...($g instanceof Association ? ['position' => $position] : [])],
            ['position' => $position, 'is_executive' => true, 'status' => 'active', 'tenure_start' => now()->toDateString(), 'tenure_end' => null, 'joined_at' => now()]
        );
        $u->refresh()->syncLeaderRole();
    }

    public static function slug(string $name, string $model): string
    {
        $base = \Illuminate\Support\Str::slug($name) ?: 'group';
        $slug = $base;
        for ($i = 2; $model::where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
