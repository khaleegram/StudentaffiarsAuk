<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function create()
    {
        return Inertia::render('Auth/Login');
    }

    public function store(Request $request)
    {
        $credentials = $request->validate(['email' => 'required|email', 'password' => 'required|string']);

        if (! Auth::attempt([...$credentials, 'is_active' => true], true)) {
            return back()->withErrors(['email' => 'Wrong email or password. Please try again.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended('/dashboard');
    }

    public function showRegister()
    {
        return Inertia::render('Auth/Register');
    }

    /** Self-registration always creates a student. Other roles are assigned by Student Affairs. */
    public function register(Request $request)
    {
        $request->merge(['student_id' => \App\Rules\RegistrationNumber::clean($request->input('student_id'))]);
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:190|unique:users',
            'student_id' => ['required', 'string', 'max:30', 'unique:users', new \App\Rules\RegistrationNumber],
            'gender' => 'required|in:male,female',
            'phone' => 'nullable|string|max:30',
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = User::create([...$data, 'role' => Role::Student]);
        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect('/dashboard')->with('success', 'Welcome! Your account is ready.');
    }

    public function destroy(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
