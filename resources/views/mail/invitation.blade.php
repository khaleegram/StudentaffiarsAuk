<!doctype html>
<html><body style="margin:0;background:#0f0b24;padding:24px;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:480px;margin:auto;background:#fff;border-radius:24px;overflow:hidden">
  <div style="background:linear-gradient(135deg,#7c3aed,#ec4899,#f59e0b);padding:32px 28px;color:#fff">
    <div style="font-size:13px;letter-spacing:2px;font-weight:bold;opacity:.85">AL-QALAM UNIVERSITY KATSINA</div>
    <div style="font-size:28px;font-weight:800;margin-top:8px">You're invited 🎉</div>
  </div>
  <div style="padding:28px;color:#1f2937;font-size:16px;line-height:1.6">
    <p>Student Affairs has invited you to join the app as a <strong>{{ $invitation->role->value === 'admin' ? 'Student Affairs Admin' : ucfirst($invitation->role->value) }}</strong>@if($invitation->association) for <strong>{{ $invitation->association->name }}</strong>@endif.</p>
    <p style="text-align:center;margin:28px 0"><a href="{{ $link }}" style="background:#7c3aed;color:#fff;text-decoration:none;font-weight:bold;padding:16px 32px;border-radius:14px;display:inline-block">Create my account</a></p>
    <p style="font-size:14px;color:#6b7280">This link works once and expires on {{ $invitation->expires_at->format('j M Y') }}. If the button doesn't work, copy this address into your browser:<br><span style="word-break:break-all">{{ $link }}</span></p>
    <p style="font-size:14px;color:#6b7280">Didn't expect this? Ignore this email.</p>
  </div>
</div></body></html>
