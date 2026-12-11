<!doctype html>
<html><body style="margin:0;background:#0f0b24;padding:24px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:480px;margin:auto;background:#fff;border-radius:24px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#7c3aed,#ec4899,#f59e0b);padding:32px 28px;color:#fff">
    <div style="font-size:13px;letter-spacing:2px;font-weight:bold;opacity:.85">AL-QALAM UNIVERSITY KATSINA</div>
    <div style="font-size:28px;font-weight:800;margin-top:8px">Reset your password 🔑</div>
  </div>
  <div style="padding:28px;color:#1f2937;font-size:16px;line-height:1.6">
    <p>Hi {{ $name }},</p>
    <p>We got a request to reset your password. Tap the button to choose a new one.</p>
    <p style="text-align:center;margin:28px 0"><a href="{{ $link }}" style="background:#7c3aed;color:#fff;text-decoration:none;font-weight:bold;padding:16px 32px;border-radius:14px;display:inline-block">Choose a new password</a></p>
    <p style="font-size:14px;color:#6b7280">This link expires in 60 minutes. If the button doesn't work, copy this address into your browser:<br><span style="word-break:break-all">{{ $link }}</span></p>
    <p style="font-size:14px;color:#6b7280">Didn't ask for this? You can ignore this email. Your password stays the same.</p>
  </div>
</div></body></html>
