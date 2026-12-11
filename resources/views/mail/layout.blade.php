<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{{ $heading ?? 'AUK Student Affairs' }}</title></head>
<body style="margin:0;padding:0;background:#faf8f4;-webkit-text-size-adjust:100%">
@isset($preview)<div style="display:none;max-height:0;overflow:hidden;opacity:0">{{ $preview }}</div>@endisset
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f4"><tr><td align="center" style="padding:28px 14px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td style="padding:0 6px 16px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="width:40px;height:40px;background:#3f6b4a;border-radius:12px;text-align:center;color:#fff;font:700 20px/40px Arial,Helvetica,sans-serif">A</td>
        <td style="padding-left:12px;font:700 15px/1.2 Arial,Helvetica,sans-serif;color:#1c2434">AUK Student Affairs<br><span style="font-weight:400;font-size:12px;color:#727a8a">Al-Qalam University, Katsina</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="background:linear-gradient(135deg,#e5efe3,#f3f1e8 55%,#f8eddc);background-color:#eef0e4;border-radius:28px 28px 0 0;padding:34px 28px 28px">
      <div style="font:700 28px/1.2 Arial,Helvetica,sans-serif;color:#1c2434">{{ $heading }}</div>
      @isset($subheading)<div style="margin-top:8px;font:400 15px/1.5 Arial,Helvetica,sans-serif;color:#5b6577">{{ $subheading }}</div>@endisset
    </td></tr>
    <tr><td style="background:#ffffff;border:1px solid #e8e4db;border-top:0;border-radius:0 0 28px 28px;padding:28px;font:400 16px/1.65 Arial,Helvetica,sans-serif;color:#2a3245">
      @yield('body')
      @hasSection('button')
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 6px"><tr><td style="background:#a8682b;border-radius:999px">
        <a href="@yield('button_url')" style="display:inline-block;padding:15px 30px;font:700 16px/1 Arial,Helvetica,sans-serif;color:#ffffff;text-decoration:none">@yield('button')</a>
      </td></tr></table>
      <p style="margin:18px 0 0;font:400 13px/1.6 Arial,Helvetica,sans-serif;color:#727a8a">Button not working? Copy this address into your browser:<br><a href="@yield('button_url')" style="color:#a8682b;word-break:break-all">@yield('button_url')</a></p>
      @endif
      @yield('after')
    </td></tr>
    <tr><td style="padding:20px 10px;text-align:center;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#727a8a">
      You are receiving this because of your account on AUK Student Affairs.<br>Questions? Reply to this email or write to hello@loomis.digital.
    </td></tr>
  </table>
</td></tr></table>
</body></html>
