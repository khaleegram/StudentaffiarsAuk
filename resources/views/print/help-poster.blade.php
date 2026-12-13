<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>@page { size: {{ $size === 'a5' ? 'A5' : 'A4' }}; margin: 0; }</style>
<title>Student Affairs help poster ({{ strtoupper($size) }})</title>
<style>
    * { box-sizing: border-box; }
    html, body { margin: 0; }
    body { font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif; color: #1c2434; background: #d9d6cd; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #e7e5df; }
    .bar a, .bar button { padding: 10px 16px; border-radius: 999px; border: 1px solid #d4d4d8; background: #fff; color: #3f3f46; font: 600 14px/1 inherit; text-decoration: none; cursor: pointer; }
    .bar .on { background: #174c33; border-color: #174c33; color: #fff; }
    .stage { padding: 18px 8px 40px; display: flex; justify-content: center; }

    /* One sheet. A4 is 210x297 mm, A5 is 148x210 mm; everything inside is sized in mm so it prints true. */
    .sheet { background: #fff; position: relative; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 6px 30px rgba(0,0,0,.18); }
    .a4 { width: 210mm; height: 297mm; }
    .a5 { width: 148mm; height: 210mm; }
    @media screen and (max-width: 820px) { .a4 { zoom: .42; } .a5 { zoom: .6; } }

    .top { background: #174c33; color: #fff; display: flex; align-items: center; gap: 4mm; padding: 9mm 12mm; }
    .a5 .top { padding: 6mm 8mm; gap: 3mm; }
    .top img { width: 20mm; height: 20mm; background: #fff; border-radius: 50%; padding: 1.2mm; }
    .a5 .top img { width: 14mm; height: 14mm; }
    .top .u { font-size: 4mm; letter-spacing: .16em; text-transform: uppercase; color: #e4c67a; font-weight: 700; }
    .top .n { font-size: 7mm; font-weight: 700; margin-top: 1mm; }
    .a5 .top .u { font-size: 2.8mm; } .a5 .top .n { font-size: 4.6mm; }

    .body { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 11mm 14mm 9mm; }
    .a5 .body { padding: 7mm 9mm 5mm; }
    h1 { margin: 0; font-size: 17mm; line-height: 1.02; letter-spacing: -.02em; color: #0b2e1f; }
    .a5 h1 { font-size: 11mm; }
    .sub { margin: 4mm 0 0; font-size: 6.2mm; color: #3f3f46; max-width: 150mm; }
    .a5 .sub { font-size: 4.2mm; max-width: 110mm; margin-top: 2.5mm; }
    .qr { margin-top: 8mm; padding: 6mm; border: 1.2mm solid #174c33; border-radius: 7mm; background: #fff; }
    .a5 .qr { margin-top: 5mm; padding: 3.5mm; border-width: .9mm; border-radius: 5mm; }
    .qr svg { display: block; width: 100mm; height: 100mm; }
    .a5 .qr svg { width: 66mm; height: 66mm; }
    .scan { margin-top: 5mm; font-size: 8mm; font-weight: 800; color: #174c33; letter-spacing: .02em; }
    .a5 .scan { font-size: 5.4mm; margin-top: 3mm; }
    .url { margin-top: 2mm; font: 600 5.4mm/1.2 ui-monospace, Menlo, Consolas, monospace; color: #0b2e1f; word-break: break-all; }
    .a5 .url { font-size: 3.6mm; }

    .steps { display: flex; gap: 5mm; width: 100%; margin-top: 8mm; text-align: left; }
    .a5 .steps { gap: 3mm; margin-top: 5mm; }
    .step { flex: 1; background: #f3f6f4; border-radius: 4mm; padding: 4.5mm; }
    .a5 .step { padding: 3mm; border-radius: 3mm; }
    .step b { display: inline-grid; place-items: center; width: 8mm; height: 8mm; border-radius: 50%; background: #174c33; color: #fff; font-size: 4.6mm; }
    .a5 .step b { width: 5.6mm; height: 5.6mm; font-size: 3.4mm; }
    .step p { margin: 2.5mm 0 0; font-size: 4.6mm; font-weight: 600; line-height: 1.25; color: #1c2434; }
    .a5 .step p { font-size: 3.2mm; margin-top: 1.6mm; }

    .foot { margin-top: auto; width: 100%; background: #f4efe0; border-top: .8mm solid #c9a24a; padding: 5mm 12mm; text-align: center; }
    .a5 .foot { padding: 3.2mm 8mm; }
    .foot .ha { font-size: 5.6mm; font-weight: 700; color: #6b4e0f; }
    .foot .ha2 { margin-top: 1mm; font-size: 4.2mm; color: #52525b; }
    .a5 .foot .ha { font-size: 3.8mm; } .a5 .foot .ha2 { font-size: 2.9mm; }

    @media print {
        body { background: #fff; }
        .bar, .stage { padding: 0; }
        .bar { display: none; }
        .sheet { box-shadow: none; zoom: 1 !important; }
    }
</style>
</head>
<body>
<div class="bar">
    <a href="?size=a4" class="{{ $size === 'a4' ? 'on' : '' }}">Poster (A4)</a>
    <a href="?size=a5" class="{{ $size === 'a5' ? 'on' : '' }}">Flyer (A5)</a>
    <button class="on" onclick="window.print()">Print or save as PDF</button>
    <a href="/admin/help-qr">Back</a>
</div>
<div class="stage">
    <div class="sheet {{ $size }}">
        <div class="top">
            <img src="/images/logo.png" alt="">
            <div><div class="u">Al-Qalam University, Katsina</div><div class="n">Student Affairs</div></div>
        </div>
        <div class="body">
            <h1>Need help?</h1>
            <p class="sub">Ask for a letter or document, report a problem, or share an idea. We reply in the app.</p>
            <div class="qr">{!! $svg !!}</div>
            <div class="scan">Scan with your phone camera</div>
            <div class="url">{{ preg_replace('#^https?://#', '', $link) }}</div>
            <div class="steps">
                <div class="step"><b>1</b><p>Scan the code</p></div>
                <div class="step"><b>2</b><p>Sign in, or create an account</p></div>
                <div class="step"><b>3</b><p>Tell us what you need</p></div>
            </div>
        </div>
        <div class="foot">
            <div class="ha">Kuna buƙatar taimako? Ku duba wannan lambar QR da wayarku.</div>
            <div class="ha2">Ku shiga ko ku buɗe asusu, sannan ku faɗa mana abin da kuke buƙata.</div>
        </div>
    </div>
</div>
</body>
</html>
