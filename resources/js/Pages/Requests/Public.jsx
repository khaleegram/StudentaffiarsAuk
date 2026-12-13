import { Head, Link } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';

const KINDS = [
    ['complaint', 'warn', 'Report a problem', 'Tell us what went wrong'],
    ['request', 'ask', 'Ask for something', 'A letter, a document, an appointment'],
    ['feedback', 'idea', 'Share an idea', 'Say what you think'],
];

/** What a visitor sees when they scan the Help poster. They can read their options; sending needs an account. */
export default function Public() {
    return (
        <>
            <Head title="Help" />
            <div className="rounded-3xl bg-brand-800 p-5 text-white shadow-lg shadow-brand-900/20">
                <div className="text-[11px] font-bold uppercase tracking-[.16em] text-gold-300">Student Affairs</div>
                <h1 className="mt-1.5 text-[26px] font-bold leading-tight tracking-tight">How can we help?</h1>
                <p className="mt-1.5 text-[14.5px] leading-snug text-white/80">Tell us what you need. Student Affairs replies right here in the app.</p>
            </div>

            <h2 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wider text-zinc-500">Choose what you need</h2>
            <div className="grid gap-2.5">
                {KINDS.map(([k, icon, title, sub]) => (
                    <Link key={k} href={`/requests/new?type=${k}`} className="panel flex items-center gap-3.5 p-3.5 active:scale-[.99]">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Glyph name={icon} className="h-6 w-6" /></span>
                        <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">{title}</span><span className="block text-[13px] text-zinc-500">{sub}</span></span>
                        <Glyph name="chevron" weight="bold" className="h-4 w-4 text-zinc-300" />
                    </Link>
                ))}
            </div>

            <div className="panel mt-5 p-4">
                <div className="text-[15px] font-bold text-zinc-900">You need an account to send a message</div>
                <p className="mt-1 text-[13.5px] leading-snug text-zinc-500">It takes less than a minute. We use it so Student Affairs knows who to reply to.</p>
                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <Link href="/register" className="flex min-h-12 items-center justify-center rounded-full bg-brand-700 text-[15px] font-semibold text-white active:bg-brand-800">Create account</Link>
                    <Link href="/login" className="flex min-h-12 items-center justify-center rounded-full bg-white text-[15px] font-semibold text-brand-800 ring-1 ring-zinc-300 active:bg-zinc-50">Sign in</Link>
                </div>
            </div>
        </>
    );
}
