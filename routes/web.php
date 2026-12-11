<?php

use App\Http\Controllers\{AdminController, AnnouncementController, AuthController, DashboardController, FileController, InviteController, PasswordResetController, NotificationController, PaymentController, ProfileController, ProgrammeController, ProposalController, ScheduleController, StudentRequestController};
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard');

// Only the public sign-in pages are listed; everything else is private and noindex.
Route::get('/sitemap.xml', fn () => response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    .collect(['/login', '/register'])->map(fn ($p) => '<url><loc>'.e(url($p)).'</loc><changefreq>monthly</changefreq></url>')->implode('')
    .'</urlset>', 200, ['Content-Type' => 'application/xml'])
);

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:login');
    Route::get('/forgot-password', [PasswordResetController::class, 'request']);
    Route::post('/forgot-password', [PasswordResetController::class, 'email'])->middleware('throttle:5,1');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'form']);
    Route::post('/reset-password', [PasswordResetController::class, 'update'])->middleware('throttle:10,1');
    Route::get('/invite/{token}', [InviteController::class, 'show']);
    Route::post('/invite/{token}', [InviteController::class, 'accept'])->middleware('throttle:10,1');
    Route::get('/register', [AuthController::class, 'showRegister']);
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
});

// Paystack webhook: exempt from CSRF in bootstrap/app.php, authenticated by HMAC signature.
Route::post('/webhooks/paystack', [PaymentController::class, 'webhook'])->middleware('throttle:60,1');

// Public files (banners, logos) are open; private files are authorised inside the controller.
Route::get('/files/{file}', [FileController::class, 'show'])->name('files.show');

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'destroy']);
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'password'])->middleware('throttle:6,1');

    // Programmes
    Route::get('/programmes', [ProgrammeController::class, 'index']);
    Route::get('/programmes/create', [ProgrammeController::class, 'create']);
    Route::post('/programmes', [ProgrammeController::class, 'store']);
    Route::get('/programmes/{programme}', [ProgrammeController::class, 'show']);
    Route::get('/programmes/{programme}/edit', [ProgrammeController::class, 'edit']);
    Route::post('/programmes/{programme}', [ProgrammeController::class, 'update']); // POST: multipart (banner) cannot use PUT
    Route::post('/programmes/{programme}/register', [ProgrammeController::class, 'register'])->middleware('throttle:20,1');
    Route::delete('/programmes/{programme}/register', [ProgrammeController::class, 'cancel']);
    Route::get('/programmes/{programme}/participants', [ProgrammeController::class, 'participants']);
    Route::post('/programmes/{programme}/sessions', [ProgrammeController::class, 'storeSession']);
    Route::delete('/sessions/{session}', [ProgrammeController::class, 'destroySession']);
    Route::post('/programmes/{programme}/pay', [PaymentController::class, 'start'])->middleware('throttle:10,1');
    Route::get('/payments/callback', [PaymentController::class, 'callback'])->name('payments.callback');

    Route::get('/schedule', ScheduleController::class);

    // Announcements & notifications
    Route::get('/announcements', [AnnouncementController::class, 'index']);
    Route::get('/announcements/create', [AnnouncementController::class, 'create']);
    Route::post('/announcements', [AnnouncementController::class, 'store'])->middleware('throttle:20,1');
    Route::get('/announcements/{id}', [AnnouncementController::class, 'show']);
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);
    Route::get('/notifications/{id}/open', [NotificationController::class, 'read']);
    Route::post('/push/subscribe', [NotificationController::class, 'subscribe']);
    Route::post('/push/unsubscribe', [NotificationController::class, 'unsubscribe']);

    // Requests, complaints, feedback
    Route::get('/requests', [StudentRequestController::class, 'index']);
    Route::get('/requests/new', [StudentRequestController::class, 'create']);
    Route::post('/requests', [StudentRequestController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/requests/{studentRequest}', [StudentRequestController::class, 'show']);
    Route::post('/requests/{studentRequest}/respond', [StudentRequestController::class, 'respond']);

    // Proposals
    Route::get('/proposals', [ProposalController::class, 'index'])->middleware('role:leader,admin');
    Route::get('/proposals/new', [ProposalController::class, 'create'])->middleware('role:leader');
    Route::post('/proposals', [ProposalController::class, 'store'])->middleware('role:leader');
    Route::get('/proposals/{proposal}', [ProposalController::class, 'show'])->middleware('role:leader,admin');
    Route::post('/proposals/{proposal}/review', [ProposalController::class, 'review'])->middleware('role:admin');

    // Student Affairs administration
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/', [AdminController::class, 'index']);
        Route::get('/invitations', [AdminController::class, 'invitations']);
        Route::post('/invitations', [AdminController::class, 'invite'])->middleware('throttle:30,1');
        Route::delete('/invitations/{invitation}', [AdminController::class, 'revokeInvite']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users', [AdminController::class, 'storeUser']);
        Route::put('/users/{user}', [AdminController::class, 'updateUser']);
        Route::get('/associations', [AdminController::class, 'associations']);
        Route::post('/associations', [AdminController::class, 'storeAssociation']);
        Route::get('/associations/{association}', [AdminController::class, 'association']);
        Route::post('/associations/{association}/members', [AdminController::class, 'storeMember']);
        Route::delete('/memberships/{membership}', [AdminController::class, 'destroyMember']);
        Route::get('/coordinators', [AdminController::class, 'coordinators']);
        Route::post('/coordinators', [AdminController::class, 'appoint']);
        Route::get('/reports', [AdminController::class, 'reports']);
        Route::get('/audit', [AdminController::class, 'audit']);
    });
});
