<?php

namespace App\Http\Controllers;

use App\Models\{Proposal, StoredFile, StudentRequest};
use App\Services\FileService;
use Illuminate\Http\Request;

class FileController extends Controller
{
    /** Public files (banners, logos) are open. Private files need authorisation, then a short-lived URL. */
    public function show(Request $request, StoredFile $file, FileService $files)
    {
        if (! $file->is_public) {
            $u = $request->user();
            abort_unless($u, 401);
            $owner = $file->attachable;
            $allowed = $u->isAdmin() || $file->uploaded_by === $u->id
                || ($owner instanceof Proposal && $u->can('view', $owner))
                || ($owner instanceof StudentRequest && $u->can('view', $owner));
            abort_unless($allowed, 403);
        }

        return $files->responseFor($file);
    }
}
