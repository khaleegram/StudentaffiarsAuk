<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

abstract class Controller
{
    use AuthorizesRequests;

    /**
     * Whoever is looking at a public page. A visitor who has not signed in gets an unsaved placeholder student
     * (no id, so nothing of anyone's is matched), and after signing in we send them back to what they were reading.
     */
    protected function viewer(Request $request): User
    {
        if ($user = $request->user()) {
            return $user;
        }
        if ($request->isMethod('GET')) {
            $request->session()->put('url.intended', $request->fullUrl());
        }

        return new User(['role' => Role::Student]);
    }

    protected function viewerCan(Request $request, string $ability, mixed $subject): bool
    {
        return Gate::forUser($this->viewer($request))->allows($ability, $subject);
    }
}
