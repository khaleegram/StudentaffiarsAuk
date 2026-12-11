<?php

namespace App\Services;

use App\Models\StoredFile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileService
{
    public const MAX_IMAGE_WIDTH = 1200;

    public static function disk(): string
    {
        return config('filesystems.upload_disk');
    }

    /** Store an upload. Public files go under public/, private ones under private/. Images are resized and compressed. */
    public function store(UploadedFile $file, bool $public, ?Model $attachTo = null, ?int $userId = null): StoredFile
    {
        $disk = self::disk();
        $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
        $path = ($public ? 'public/' : 'private/').now()->format('Y/m').'/'.Str::uuid().'.'.$ext;
        $mime = $file->getMimeType();
        $contents = null;

        if (str_starts_with((string) $mime, 'image/') && in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
            $contents = $this->resizeImage($file->getRealPath(), $ext);
        }

        Storage::disk($disk)->put($path, $contents ?? fopen($file->getRealPath(), 'r'), ['visibility' => $public ? 'public' : 'private']);

        return StoredFile::create([
            'uploaded_by' => $userId ?? auth()->id(),
            'disk' => $disk,
            'path' => $path,
            'original_name' => Str::limit($file->getClientOriginalName(), 200, ''),
            'mime' => $mime,
            'size' => $contents !== null ? strlen($contents) : $file->getSize(),
            'is_public' => $public,
            'attachable_type' => $attachTo?->getMorphClass(),
            'attachable_id' => $attachTo?->getKey(),
        ]);
    }

    private function resizeImage(string $path, string $ext): ?string
    {
        if (! function_exists('imagecreatefromstring')) {
            return null;
        }
        $img = @imagecreatefromstring((string) file_get_contents($path));
        if (! $img) {
            return null;
        }
        $w = imagesx($img);
        $h = imagesy($img);
        if ($w > self::MAX_IMAGE_WIDTH) {
            $img = imagescale($img, self::MAX_IMAGE_WIDTH, (int) round($h * self::MAX_IMAGE_WIDTH / $w));
        }
        ob_start();
        match ($ext) {
            'png' => imagepng($img, null, 8),
            'webp' => imagewebp($img, null, 78),
            default => imagejpeg($img, null, 78),
        };

        return ob_get_clean() ?: null;
    }

    /** URL to send the browser to for a file the caller is already authorised to see. */
    public function responseFor(StoredFile $file)
    {
        $disk = Storage::disk($file->disk);
        $driver = config("filesystems.disks.{$file->disk}.driver");

        if ($driver === 's3') {
            return redirect($file->is_public && config("filesystems.disks.{$file->disk}.url")
                ? $disk->url($file->path)
                : $disk->temporaryUrl($file->path, now()->addMinutes(5), ['ResponseContentDisposition' => 'inline; filename="'.addslashes($file->original_name).'"']));
        }

        return $disk->response($file->path, $file->original_name);
    }
}
