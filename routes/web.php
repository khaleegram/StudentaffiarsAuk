<?php

use App\Http\Controllers\{AdminController, AdminChatController, ChatController, AnnouncementController, AuthController, DashboardController, FileController, GroupController, HelpController, QuranController, GroupManageController, GroupToolsController, InviteController, PasswordResetController, NotificationController, PaymentController, ProfileController, PublicController, ProgrammeController, ProposalController, ScheduleController, StudentRequestController};
use Illuminate\Support\Facades\Route;

// Public, indexable pages (server-rendered): landing, clubs/associations directory, one page per association.
// Signed-out visitors get the indexable landing page (guests can still browse via /dashboard); signed-in users go to their dashboard.
Route::get('/', [PublicController::class, 'home']);
Route::get('/clubs', [PublicController::class, 'clubs']);
Route::get('/clubs/{slug}', [PublicController::class, 'club'])->where('slug', '(?!new$|create$)[a-z0-9-]+');
Route::get('/associations', [PublicController::class, 'associations']);
Route::get('/associations/{slug}', [PublicController::class, 'association'])->where('slug', '(?!new$|create$)[a-z0-9-]+');
Route::get('/sitemap.xml', [PublicController::class, 'sitemap']);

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

// The Help door: what the poster QR code opens. Anyone can read it; sending a request needs an account.
Route::get('/help', [HelpController::class, 'show']);
Route::get('/quran', [QuranController::class, 'show']);
Route::get('/quran/tajweed', [QuranController::class, 'tajweed']);
Route::get('/quran/downloads', [QuranController::class, 'downloads']);

// Anyone can look around: the home page, programmes, clubs and associations, and public news.
// Joining, paying, asking for help and chatting need an account (the routes below).
Route::get('/dashboard', DashboardController::class)->name('dashboard');
Route::get('/programmes', [ProgrammeController::class, 'index']);
Route::get('/programmes/{programme}', [ProgrammeController::class, 'show'])->whereNumber('programme');
Route::get('/groups', [GroupController::class, 'index']);
Route::get('/groups/{kind}/{id}', [GroupController::class, 'show'])->where(['kind' => 'associations|clubs', 'id' => '[0-9]+']);
Route::get('/announcements', [AnnouncementController::class, 'index']);
Route::get('/announcements/{id}', [AnnouncementController::class, 'show'])->whereNumber('id');

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'destroy']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'password'])->middleware('throttle:6,1');

    // Programmes
    Route::get('/programmes/create', [ProgrammeController::class, 'create']);
    Route::post('/programmes', [ProgrammeController::class, 'store']);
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
    Route::get('/announcements/create', [AnnouncementController::class, 'create']);
    Route::post('/announcements', [AnnouncementController::class, 'store'])->middleware('throttle:20,1');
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

    // Associations and clubs
    Route::get('/my-groups', [GroupManageController::class, 'mine']);
    Route::get('/clubs/new', [GroupManageController::class, 'createClub']);
    Route::post('/clubs', [GroupManageController::class, 'storeClub'])->middleware('throttle:10,1');
    Route::prefix('groups/{kind}/{id}')->where(['kind' => 'associations|clubs', 'id' => '[0-9]+'])->group(function () {
        Route::get('/join', [GroupController::class, 'joinForm']);
        Route::post('/join', [GroupController::class, 'join'])->middleware('throttle:20,1');
        Route::post('/quran/start', [GroupController::class, 'quranStart'])->middleware('throttle:20,1');
        Route::post('/my-level', [GroupController::class, 'changeLevel']);
        Route::delete('/join', [GroupController::class, 'leave']);
        Route::get('/edit', [GroupManageController::class, 'edit']);
        Route::post('/update', [GroupManageController::class, 'update']);
        Route::get('/members', [GroupManageController::class, 'members']);
        Route::post('/members/leader', [GroupManageController::class, 'addLeader'])->middleware('throttle:30,1');
        Route::post('/members/coordinator', [GroupManageController::class, 'assignCoordinator'])->middleware('throttle:30,1');
        Route::delete('/members/coordinator', [GroupManageController::class, 'removeCoordinator']);
        Route::post('/members/{membership}/decide', [GroupManageController::class, 'decide']);
        Route::put('/members/{membership}', [GroupManageController::class, 'updateMember']);
        Route::delete('/members/{membership}', [GroupManageController::class, 'removeMember']);
        Route::put('/members/{membership}/level', [GroupToolsController::class, 'setMemberLevel']);

        // Optional tools: switches, levels, regular meetings, attendance, key details, join questions
        Route::get('/tools', [GroupToolsController::class, 'tools']);
        Route::post('/tools', [GroupToolsController::class, 'toggle']);
        Route::get('/levels', [GroupToolsController::class, 'levels']);
        Route::post('/levels/settings', [GroupToolsController::class, 'saveLevelSettings']);
        Route::post('/levels', [GroupToolsController::class, 'storeLevel']);
        Route::put('/levels/{level}', [GroupToolsController::class, 'updateLevel']);
        Route::delete('/levels/{level}', [GroupToolsController::class, 'destroyLevel']);
        Route::post('/levels/{level}/move', [GroupToolsController::class, 'moveLevel']);
        Route::get('/schedule', [GroupToolsController::class, 'schedule']);
        Route::post('/schedule', [GroupToolsController::class, 'storeSchedule']);
        Route::put('/schedule/{schedule}', [GroupToolsController::class, 'updateSchedule']);
        Route::delete('/schedule/{schedule}', [GroupToolsController::class, 'destroySchedule']);
        Route::get('/details', [GroupToolsController::class, 'details']);
        Route::post('/details', [GroupToolsController::class, 'storeDetail']);
        Route::put('/details/{detail}', [GroupToolsController::class, 'updateDetail']);
        Route::delete('/details/{detail}', [GroupToolsController::class, 'destroyDetail']);
        Route::post('/details/{detail}/move', [GroupToolsController::class, 'moveDetail']);
        Route::get('/questions', [GroupToolsController::class, 'questions']);
        Route::post('/questions', [GroupToolsController::class, 'storeQuestion']);
        Route::put('/questions/{question}', [GroupToolsController::class, 'updateQuestion']);
        Route::delete('/questions/{question}', [GroupToolsController::class, 'destroyQuestion']);
        Route::post('/questions/{question}/move', [GroupToolsController::class, 'moveQuestion']);
        Route::get('/progress', [GroupToolsController::class, 'progress']);
        Route::post('/progress/{user}', [GroupToolsController::class, 'setPosition'])->whereNumber('user');
        Route::get('/attendance', [GroupToolsController::class, 'attendance']);
        Route::get('/list/print', [GroupToolsController::class, 'printList']);
        Route::post('/attendance/mark', [GroupToolsController::class, 'mark'])->middleware('throttle:120,1');
        Route::post('/attendance/cancel', [GroupToolsController::class, 'cancelMeeting']);
    });

    // Chat: one room per association and club (membership follows the group), plus custom rooms joined by link
    Route::get('/chat', [ChatController::class, 'index']);
    Route::get('/chat/join/{token}', [ChatController::class, 'joinForm']);
    Route::post('/chat/join/{token}', [ChatController::class, 'join'])->middleware('throttle:20,1');
    Route::delete('/chat/messages/{message}', [ChatController::class, 'destroy']);
    Route::middleware([])->whereNumber('room')->group(function () {
        Route::get('/chat/{room}', [ChatController::class, 'show']);
        Route::get('/chat/{room}/messages', [ChatController::class, 'messages'])->middleware('throttle:120,1');
        Route::post('/chat/{room}/messages', [ChatController::class, 'send'])->middleware('throttle:40,1');
        Route::post('/chat/{room}/mute', [ChatController::class, 'mute']);
        Route::post('/chat/{room}/announcements', [ChatController::class, 'announcements']);
        Route::delete('/chat/{room}/leave', [ChatController::class, 'leave']);
    });

    // Student Affairs administration
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/', [AdminController::class, 'index']);
        Route::get('/invitations', [AdminController::class, 'invitations']);
        Route::post('/invitations', [AdminController::class, 'invite'])->middleware('throttle:30,1');
        Route::delete('/invitations/{invitation}', [AdminController::class, 'revokeInvite']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users', [AdminController::class, 'storeUser']);
        Route::put('/users/{user}', [AdminController::class, 'updateUser']);
        Route::get('/groups', [GroupManageController::class, 'adminIndex']);
        Route::put('/groups/{kind}/{id}/status', [GroupManageController::class, 'setStatus'])->where(['kind' => 'associations|clubs', 'id' => '[0-9]+']);
        Route::get('/associations', [AdminController::class, 'associations']);
        Route::post('/associations', [AdminController::class, 'storeAssociation']);
        Route::get('/associations/{association}', [AdminController::class, 'association']);
        Route::post('/associations/{association}/members', [AdminController::class, 'storeMember']);
        Route::delete('/memberships/{membership}', [AdminController::class, 'destroyMember']);
        Route::get('/coordinators', [AdminController::class, 'coordinators']);
        Route::post('/coordinators', [AdminController::class, 'appoint']);
        Route::get('/reports', [AdminController::class, 'reports']);
        Route::get('/audit', [AdminController::class, 'audit']);
        Route::get('/help-qr', [HelpController::class, 'qr']);
        Route::get('/help-qr.svg', [HelpController::class, 'svg']);
        Route::get('/help-qr/poster', [HelpController::class, 'poster']);
        Route::get('/chats', [AdminChatController::class, 'index']);
        Route::post('/chats', [AdminChatController::class, 'store']);
        Route::post('/chats/{room}/link', [AdminChatController::class, 'link']);
        Route::delete('/chats/{room}', [AdminChatController::class, 'destroy']);
    });
});
