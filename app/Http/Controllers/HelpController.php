<?php

namespace App\Http\Controllers;

use App\Services\QrCodeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * The public Help door (what the poster's QR code opens) and the admin tools for printing it.
 * Anyone can read the help options; sending a request still needs an account (see StudentRequestController).
 */
class HelpController extends Controller
{
    public function show(Request $request)
    {
        // Signed-in students go straight to their own Help screen.
        if ($request->user()) {
            return redirect('/requests');
        }

        // After signing in or creating an account they land on Help, ready to choose.
        $request->session()->put('url.intended', url('/requests'));

        return Inertia::render('Requests/Public');
    }

    public function qr()
    {
        $link = QrCodeService::helpLink();

        return Inertia::render('Admin/HelpQr', ['link' => $link, 'svg' => QrCodeService::svg($link)]);
    }

    public function svg()
    {
        return response(QrCodeService::svg(QrCodeService::helpLink()), 200, [
            'Content-Type' => 'image/svg+xml',
            'Content-Disposition' => 'attachment; filename="student-affairs-help-qr.svg"',
        ]);
    }

    public function poster(Request $request)
    {
        $link = QrCodeService::helpLink();

        return view('print.help-poster', [
            'svg' => QrCodeService::svg($link),
            'link' => $link,
            'size' => $request->query('size') === 'a5' ? 'a5' : 'a4',
        ]);
    }
}
