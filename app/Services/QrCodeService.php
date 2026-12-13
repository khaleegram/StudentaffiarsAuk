<?php

namespace App\Services;

use BaconQrCode\Common\ErrorCorrectionLevel;
use BaconQrCode\Renderer\Color\Rgb;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\Fill;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

/** Makes QR codes as SVG (sharp at any print size, no image extension needed). */
class QrCodeService
{
    /** The address people reach when they scan the Help poster. */
    public static function helpLink(): string
    {
        return rtrim((string) config('app.url'), '/').'/help';
    }

    /** An SVG string, dark green on white, with a 2-module quiet edge (the poster adds its own white border). */
    public static function svg(string $text, int $size = 1200): string
    {
        $fill = Fill::uniformColor(new Rgb(255, 255, 255), new Rgb(11, 46, 31));
        $writer = new Writer(new ImageRenderer(new RendererStyle($size, 2, null, null, $fill), new SvgImageBackEnd()));
        // "Q" repairs about a quarter of damage: posters get scuffed, taped and photocopied.
        $svg = $writer->writeString($text, 'UTF-8', ErrorCorrectionLevel::Q());

        return trim(preg_replace('/^<\?xml[^>]*\?>\s*/', '', $svg));
    }
}
