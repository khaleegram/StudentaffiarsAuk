<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        $u = $request->user();

        return Inertia::render('Profile', [
            'profile' => ['name' => $u->name, 'email' => $u->email, 'phone' => $u->phone, 'student_id' => $u->student_id, 'gender' => $u->gender, 'role' => $u->role->value],
            'pushDevices' => $u->pushSubscriptions()->count(),
        ]);
    }

    public function update(Request $request)
    {
        $u = $request->user();
        $rules = ['name' => 'required|string|max:120', 'phone' => 'nullable|string|max:30'];
        if (blank($u->student_id)) {
            $request->merge(['student_id' => \App\Rules\RegistrationNumber::clean($request->input('student_id'))]);
            $rules['student_id'] = ['nullable', 'string', 'max:30', 'unique:users,student_id', new \App\Rules\RegistrationNumber];
        }
        if (blank($u->gender)) {
            $rules['gender'] = 'nullable|in:male,female';
        }
        $u->update($request->validate($rules));

        return back()->with('success', 'Profile saved.');
    }

    public function password(Request $request)
    {
        $data = $request->validate(['current_password' => 'required|current_password', 'password' => ['required', 'confirmed', Password::min(8)]]);
        $request->user()->update(['password' => $data['password']]);

        return back()->with('success', 'Password changed.');
    }
}
