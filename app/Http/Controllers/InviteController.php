<?php

namespace App\Http\Controllers;

use App\Models\{AssociationMembership, AuditLog, Invitation, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class InviteController extends Controller
{
    private function find(string $token): ?Invitation
    {
        $inv = Invitation::with('association')->where('token_hash', Invitation::hash($token))->first();

        return $inv && $inv->isUsable() ? $inv : null;
    }

    public function show(string $token)
    {
        $inv = $this->find($token);

        return Inertia::render('Auth/Invite', [
            'token' => $token,
            'invite' => $inv ? ['email' => $inv->email, 'role' => $inv->role->value, 'association' => $inv->association?->name] : null,
        ]);
    }

    public function accept(Request $request, string $token)
    {
        $request->merge(['student_id' => \App\Rules\RegistrationNumber::clean($request->input('student_id'))]);
        $data = $request->validate([
            'name' => 'required|string|max:120', 'phone' => 'nullable|string|max:30',
            'password' => ['required', 'confirmed', Password::min(8)],
            'student_id' => ['nullable', 'string', 'max:30', 'unique:users,student_id', new \App\Rules\RegistrationNumber],
            'gender' => 'required|in:male,female',
        ]);
        $needsReg = Invitation::where('token_hash', Invitation::hash($token))->first()?->role === \App\Enums\Role::Student;
        if ($needsReg && blank($data['student_id'] ?? null)) {
            return back()->withErrors(['student_id' => 'Your registration number is required.']);
        }

        $user = DB::transaction(function () use ($token, $data) {
            $inv = Invitation::where('token_hash', Invitation::hash($token))->lockForUpdate()->first();
            abort_unless($inv && $inv->isUsable(), 410, 'This invitation is no longer valid.');
            abort_if(User::where('email', $inv->email)->exists(), 422, 'An account with this email already exists.');

            $user = User::create(['name' => $data['name'], 'email' => $inv->email, 'phone' => $data['phone'] ?? null, 'gender' => $data['gender'], 'student_id' => $data['student_id'] ?? null, 'password' => $data['password'], 'role' => $inv->role, 'is_active' => true]);
            $group = $inv->club_id ? \App\Models\Club::find($inv->club_id) : ($inv->association_id ? \App\Models\Association::find($inv->association_id) : null);
            if ($group && $inv->as_coordinator) {
                $group->update(['coordinator_id' => $user->id]);
            } elseif ($group) {
                \App\Services\GroupService::makeExecutive($group, $user, $inv->position ?: 'Executive');
            }
            $inv->update(['accepted_at' => now()]);
            AuditLog::record('invite.accepted', $user, ['role' => $inv->role->value]);

            return $user;
        });

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect('/')->with('success', 'Welcome aboard! Your account is ready.');
    }
}
