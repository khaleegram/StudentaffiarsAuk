<?php

namespace App\Http\Middleware;

use App\Enums\Role;
use Closure;
use Illuminate\Http\Request;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        $allowed = array_map(fn ($r) => Role::from($r), $roles);
        $user = $request->user();
        abort_unless($user && ($user->is_active ?? true) && $user->hasRole(...$allowed), 403);

        return $next($request);
    }
}
