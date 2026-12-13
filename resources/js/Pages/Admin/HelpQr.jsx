import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { PageTitle } from '../../Components/ui';

function Action({ href, icon, title, hint, onClick, external }) {
    const inner = (
        <>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name={icon} className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1 text-left"><span className="block text-[15px] font-semibold text-zinc-900">{title}</span><span className="block text-[13px] text-zinc-500">{hint}</span></span>
            <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-300" />
        </>
    );
    const cls = 'flex w-full items-center gap-3 border-b border-zinc-100 px-4 py-3 last:border-0 active:bg-zinc-50';
    if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
    return external ? <a href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a> : <a href={href} className={cls}>{inner}</a>;
}

export default function HelpQr({ link, svg }) {
    const [copied, setCopied] = useState(false);
    const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt('Copy this link', link); } };
    const png = () => {
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        const img = new Image();
        img.onload = () => {
            const c = document.createElement('canvas'); c.width = c.height = 1200;
            const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1200); x.drawImage(img, 0, 0, 1200, 1200);
            c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'student-affairs-help-qr.png'; a.click(); });
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    return (
        <>
            <Head title="Help poster" />
            <PageTitle title="Help poster (QR)" subtitle="Print it and put it up around campus" />

            <div className="panel mt-4 flex flex-col items-center p-5">
                <div className="rounded-2xl border-4 border-brand-700 bg-white p-3" aria-label="QR code for the Help page" dangerouslySetInnerHTML={{ __html: svg.replace('<svg', '<svg style="display:block;width:208px;height:208px"') }} />
                <div className="mt-3 text-[15px] font-bold text-brand-800">Scan for help</div>
                <div className="mt-1 flex w-full items-center justify-center gap-2">
                    <code className="min-w-0 truncate rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[13px] text-zinc-700">{link}</code>
                    <button onClick={copy} className="min-h-9 shrink-0 rounded-full bg-brand-700 px-3.5 text-[13px] font-semibold text-white active:scale-95">{copied ? 'Copied' : 'Copy'}</button>
                </div>
            </div>

            <h2 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wider text-zinc-500">Print or save</h2>
            <div className="panel overflow-hidden">
                <Action href="/admin/help-qr/poster?size=a4" external icon="file" title="Poster (A4)" hint="Big, for walls and notice boards" />
                <Action href="/admin/help-qr/poster?size=a5" external icon="file" title="Flyer (A5)" hint="Smaller, for hand-outs and doors" />
                <Action onClick={png} icon="attach" title="Download QR as a picture (PNG)" hint="For WhatsApp, posters you design yourself" />
                <Action href="/admin/help-qr.svg" icon="attach" title="Download QR for designers (SVG)" hint="Stays sharp at any size" />
            </div>

            <div className="panel mt-5 p-4 text-[13.5px] leading-relaxed text-zinc-600">
                <div className="mb-1 text-[14px] font-bold text-zinc-900">Before you print</div>
                <ul className="list-disc space-y-1 pl-5">
                    <li>Scan it with your own phone first. It should open the Help page.</li>
                    <li>Anyone who scans can read the options. To send a message they must sign in or create an account.</li>
                    <li>The code points to <b>{link}</b>. If the address of the app ever changes, make a new poster.</li>
                </ul>
            </div>
        </>
    );
}
