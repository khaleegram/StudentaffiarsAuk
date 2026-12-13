import { useState } from 'react';
import { Link } from '@inertiajs/react';

/* Design system. Every screen is built from these so the whole app looks and behaves the same. */

const ICONS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    chat: 'M4 5h16v11H9l-5 4z',
    bell: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4',
    megaphone: 'M3 11v3l12 5V6zM15 9a3 3 0 010 6M6 14l1 5h3',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 6.5M18 14a7 7 0 013 6',
    chevron: 'M9 6l6 6-6 6',
    back: 'M15 6l-6 6 6 6',
    clock: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
    pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
    alert: 'M12 8v5M12 16.5v.01M10.3 4l-8 14a2 2 0 001.7 3h16a2 2 0 001.7-3l-8-14a2 2 0 00-3.4 0z',
    check: 'M5 12l5 5 9-10',
    plus: 'M12 5v14M5 12h14',
    file: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
    wallet: 'M3 7h17v13H3zM3 7l3-3h12v3M16 13.5h2',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    send: 'M4 12l16-8-6 16-3-7z',
    download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
    heart: 'M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z',
    logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    pulse: 'M2 12h4l3-8 5 16 3-8h5',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
};

export function Icon({ name, className = 'h-6 w-6' }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <path d={ICONS[name]} />
        </svg>
    );
}

export const naira = (kobo) => '₦' + (kobo / 100).toLocaleString('en-NG', { maximumFractionDigits: 2 });
export const feeLabel = (kobo, period) => (kobo > 0 ? `${naira(kobo)}${period === 'monthly' ? ' / month' : ''}` : 'Free');

/* Colour tones. Full class names so Tailwind can see them. */
export const TONES = {
    emerald: { soft: 'bg-brand-50 text-brand-800', solid: 'bg-brand-700 text-white', pastel: 'bg-brand-50 text-brand-800', chip: 'bg-white text-brand-700', ring: 'ring-brand-100' },
    indigo: { soft: 'bg-brand-50 text-brand-800', solid: 'bg-brand-700 text-white', pastel: 'bg-brand-50 text-brand-800', chip: 'bg-white text-brand-700', ring: 'ring-brand-100' },
    violet: { soft: 'bg-brand-50 text-brand-800', solid: 'bg-brand-700 text-white', pastel: 'bg-brand-50 text-brand-800', chip: 'bg-white text-brand-700', ring: 'ring-brand-100' },
    sky: { soft: 'bg-zinc-100 text-zinc-700', solid: 'bg-zinc-700 text-white', pastel: 'bg-zinc-100 text-zinc-800', chip: 'bg-white text-zinc-600', ring: 'ring-zinc-200' },
    amber: { soft: 'bg-gold-50 text-gold-600', solid: 'bg-gold-500 text-white', pastel: 'bg-gold-50 text-gold-600', chip: 'bg-white text-gold-600', ring: 'ring-gold-200' },
    rose: { soft: 'bg-rose-50 text-rose-700', solid: 'bg-rose-600 text-white', pastel: 'bg-rose-50 text-rose-800', chip: 'bg-white text-rose-700', ring: 'ring-rose-200' },
    gray: { soft: 'bg-zinc-100 text-zinc-700', solid: 'bg-zinc-700 text-white', pastel: 'bg-zinc-100 text-zinc-800', chip: 'bg-white text-zinc-600', ring: 'ring-zinc-200' },
    warn: { soft: 'bg-amber-50 text-amber-800', solid: 'bg-amber-600 text-white', pastel: 'bg-amber-50 text-amber-800', chip: 'bg-white text-amber-700', ring: 'ring-amber-200' },
};

/** Logo if there is one, otherwise the first letters on soft green. */
export function Avatar({ name = '?', logo, size = 'h-12 w-12', text = 'text-lg' }) {
    const initials = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    return logo
        ? <img src={logo} alt="" className={`${size} shrink-0 rounded-xl bg-white object-cover ring-1 ring-zinc-200`} />
        : <span className={`${size} ${text} flex shrink-0 items-center justify-center rounded-xl bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-100`}>{initials}</span>;
}

export function Card({ className = '', children, ...p }) {
    return <div className={`panel rounded-xl p-4 ${className}`} {...p}>{children}</div>;
}

export function PageTitle({ title, subtitle, back, action }) {
    return (
        <div className="mb-4 flex items-center gap-2">
            <div className="min-w-0 flex-1 leading-tight">
                <h1 className="truncate text-[19px] font-bold tracking-tight text-zinc-900">{title}</h1>
                {subtitle && <p className="mt-0.5 line-clamp-2 text-[12.5px] text-zinc-500">{subtitle}</p>}
            </div>
            {action}
        </div>
    );
}

export function Section({ title, action, children, className = 'mt-6' }) {
    return (
        <section className={className}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{title}</h2>
                {action && <Link href={action.href} className="shrink-0 text-[13.5px] font-medium text-brand-700">{action.label}</Link>}
            </div>
            {children}
        </section>
    );
}

export function Badge({ tone = 'gray', children }) {
    return <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${TONES[tone].soft}`}>{children}</span>;
}

export const STATUS = {
    open: ['emerald', 'Open'], closed: ['gray', 'Closed'], draft: ['gray', 'Draft'], archived: ['gray', 'Archived'],
    confirmed: ['emerald', 'Registered'], pending_payment: ['warn', 'Payment needed'], cancelled: ['gray', 'Cancelled'],
    submitted: ['sky', 'Under review'], approved: ['emerald', 'Approved'], rejected: ['rose', 'Not approved'],
    in_review: ['sky', 'In review'], resolved: ['emerald', 'Resolved'],
};
export function StatusBadge({ status }) {
    const [tone, label] = STATUS[status] ?? ['gray', status];
    return <Badge tone={tone}>{label}</Badge>;
}

/* Minimum 48px tall so thumbs hit it easily. */
export function Button({ href, variant = 'primary', className = '', children, ...p }) {
    const v = {
        primary: 'bg-brand-700 text-white active:bg-brand-800',
        indigo: 'bg-brand-700 text-white active:bg-brand-800',
        amber: 'bg-brand-700 text-white active:bg-brand-800',
        soft: 'bg-brand-50 text-brand-800 active:bg-brand-100',
        outline: 'bg-white text-zinc-800 ring-1 ring-zinc-300 active:bg-zinc-50',
        danger: 'bg-white text-rose-700 ring-1 ring-rose-200 active:bg-rose-50',
        light: 'bg-white/15 text-white active:bg-white/25',
    }[variant];
    const cls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-medium transition-colors duration-150 disabled:opacity-60 ${v} ${className}`;
    return href ? <Link href={href} className={cls} {...p}>{children}</Link> : <button className={cls} {...p}>{children}</button>;
}

/** A shortcut: small icon, label, hint. Used on admin lists. */
export function Tile({ href, icon, label, hint, badge }) {
    return (
        <Link href={href} className="panel relative flex items-center gap-3 rounded-xl p-3.5 transition-colors hover:border-zinc-300 active:bg-zinc-50">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name={icon} className="h-5 w-5" /></span>
            <span className="min-w-0">
                <span className="block truncate text-[14.5px] font-medium text-zinc-900">{label}</span>
                <span className="block truncate text-[12.5px] text-zinc-500">{hint}</span>
            </span>
            {badge > 0 && <span className="absolute right-3 top-3 min-w-5 rounded-full bg-gold-500 px-1.5 text-center text-[11px] font-semibold leading-5 text-white">{badge}</span>}
        </Link>
    );
}

export function Stat({ value, label }) {
    return (
        <div className="panel rounded-xl px-4 py-3.5">
            <div className="text-[24px] font-semibold tabular-nums tracking-[-0.02em] text-zinc-900">{value}</div>
            <div className="mt-0.5 truncate text-[12.5px] text-zinc-500">{label}</div>
        </div>
    );
}

export function Row({ href, icon, title, meta, right, unread }) {
    const inner = (
        <>
            {icon && <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon name={icon} className="h-[18px] w-[18px]" /></span>}
            <span className="min-w-0 flex-1">
                <span className={`block line-clamp-2 text-[14.5px] leading-snug text-zinc-900 ${unread ? 'font-semibold' : 'font-medium'}`}>{title}</span>
                {meta && <span className="block truncate text-[12.5px] text-zinc-500">{meta}</span>}
            </span>
            {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" />}
            {right}
            {href && <Icon name="chevron" className="h-4 w-4 shrink-0 text-zinc-400" />}
        </>
    );
    const cls = 'flex min-h-[3.5rem] items-center gap-3 py-2.5';
    return href ? <Link href={href} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>;
}

export function List({ children }) {
    return <div className="panel divide-y divide-zinc-100 rounded-xl px-4">{children}</div>;
}

export function Empty({ icon = 'grid', title, hint, action }) {
    return (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-300 px-5 py-8 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon name={icon} className="h-5 w-5" /></span>
            <div className="text-[15px] font-medium text-zinc-900">{title}</div>
            {hint && <div className="mt-1 max-w-xs text-[13.5px] text-zinc-500">{hint}</div>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

export function Pager({ data }) {
    if (!data || (!data.prev_page_url && !data.next_page_url)) return null;
    return (
        <div className="mt-4 flex justify-between gap-3">
            {data.prev_page_url ? <Button href={data.prev_page_url} variant="outline" preserveScroll>← Previous</Button> : <span />}
            {data.next_page_url ? <Button href={data.next_page_url} variant="outline" preserveScroll>Next →</Button> : <span />}
        </div>
    );
}

/* ---- Forms: large inputs, labels always visible, errors in plain words ---- */
const input = 'w-full rounded-xl border-0 bg-white px-3.5 py-3 text-[15px] text-zinc-900 ring-1 ring-zinc-300 placeholder:text-zinc-400 focus:ring-2 focus:ring-brand-600 outline-none';

export function Field({ label, error, hint, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-[13.5px] font-medium text-zinc-700">{label}</span>
            {children}
            {hint && !error && <span className="mt-1 block text-[13px] text-zinc-500">{hint}</span>}
            {error && <span className="mt-1 block text-sm font-medium text-rose-600">{error}</span>}
        </label>
    );
}
export function Input(p) {
    const [show, setShow] = useState(false);
    if (p.type !== 'password') return <input className={input} {...p} />;
    return (
        <span className="relative block">
            <input className={`${input} pr-12`} {...p} type={show ? 'text' : 'password'} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-zinc-500 active:text-zinc-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                    {show && <path d="M4 20 20 4" />}
                </svg>
            </button>
        </span>
    );
}
import { formatRegNo, REG_EXAMPLE } from '../lib/regno';
export const RegInput = ({ value, onChange, ...p }) => (
    <input className={input} value={value} autoCapitalize="characters" autoComplete="off" spellCheck="false" maxLength={15} placeholder={REG_EXAMPLE}
        onChange={(e) => onChange(formatRegNo(e.target.value, e.target.value.length >= value.length))} {...p} />
);
export const Textarea = (p) => <textarea rows={4} className={input} {...p} />;
export const Select = ({ children, ...p }) => <select className={input} {...p}>{children}</select>;

export function Segmented({ options, value, onChange }) {
    return (
        <div className="flex gap-1 rounded-xl bg-zinc-200/60 p-1">
            {options.map(([v, l]) => (
                <button type="button" key={v} onClick={() => onChange(v)} className={`min-h-9 flex-1 rounded-lg px-2 text-[13.5px] font-medium transition ${value === v ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>{l}</button>
            ))}
        </div>
    );
}

/** On/off switch. A big target, with the state also written in words for clarity. */
export function Toggle({ on, onChange, label, disabled }) {
    return (
        <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition disabled:opacity-60 ${on ? 'bg-brand-700' : 'bg-zinc-300'}`}>
            <span className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
    );
}

/** Small pill buttons used for choices (days, filters). */
export function Chip({ active, onClick, children }) {
    return (
        <button type="button" onClick={onClick} aria-pressed={!!active}
            className={`min-h-10 shrink-0 rounded-full px-4 text-[13.5px] font-medium transition active:scale-95 ${active ? 'bg-brand-700 text-white' : 'bg-white text-zinc-700 ring-1 ring-zinc-300'}`}>{children}</button>
    );
}

export function GenderPick({ value, onChange, error }) {
    return (
        <div>
            <div className="mb-1.5 text-sm font-semibold text-zinc-800">Gender</div>
            <div className="grid grid-cols-2 gap-2">
                {[['male', 'Male'], ['female', 'Female']].map(([v, l]) => (
                    <button type="button" key={v} onClick={() => onChange(v)} aria-pressed={value === v}
                        className={`min-h-12 rounded-xl text-[15px] font-semibold transition active:scale-[.98] ${value === v ? 'bg-brand-700 text-white' : 'bg-white text-zinc-700 ring-1 ring-zinc-300'}`}>{l}</button>
                ))}
            </div>
            {error && <p className="mt-1 text-sm font-medium text-rose-600">{error}</p>}
        </div>
    );
}
