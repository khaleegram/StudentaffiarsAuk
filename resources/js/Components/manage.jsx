import { useState } from 'react';
import Glyph from './Glyph';
import { toneOf } from '../lib/detailIcons';

/** A Mushaf page is 15 lines. Filled lines show how much of a page a portion is; a hizb fills the whole page. */
export function LineBars({ n, className = '' }) {
    const filled = Math.min(15, Math.max(1, Math.round(n)));
    return (
        <span role="img" aria-label={`${Math.round(n)} lines`} className={`flex h-[54px] w-9 shrink-0 flex-col justify-between rounded-[5px] bg-white p-1.5 ring-1 ring-zinc-300 ${className}`}>
            {Array.from({ length: 15 }, (_, i) => <span key={i} className={`h-[2px] rounded-full ${i < filled ? (n > 15 ? 'bg-gold-500' : 'bg-brand-600') : 'bg-zinc-200'}`} style={{ width: i % 5 === 4 ? '70%' : '100%' }} />)}
        </span>
    );
}

/** S M T W T F S with the meeting days filled in. */
export function WeekStrip({ days, label }) {
    return (
        <div className="flex items-center justify-between" role="img" aria-label={label}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, n) => (
                <span key={n} aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-full text-[13px] font-semibold ${(days ?? []).map(Number).includes(n) ? 'bg-brand-700 text-white' : 'text-zinc-400'}`}>{d}</span>
            ))}
        </div>
    );
}

/** Regular meetings as read by a member: the week, then the words. */
export function Meetings({ schedules }) {
    return (
        <div className="divide-y divide-zinc-200/80">
            {schedules.map((m) => (
                <div key={m.id} className="py-3.5 first:pt-1">
                    <WeekStrip days={m.days} label={m.summary} />
                    <div className="mt-3 text-[17px] font-semibold leading-snug tracking-tight text-zinc-900">{m.summary}</div>
                    {[m.title, m.venue, m.level].some(Boolean) && <div className="text-[13px] text-zinc-500">{[m.title, m.venue, m.level].filter(Boolean).join(' · ')}</div>}
                </div>
            ))}
        </div>
    );
}

/** Long text stays short until the reader asks for the rest. */
export function Clamp({ text }) {
    const [open, setOpen] = useState(false);
    const long = text.length > 230;
    return (
        <div>
            <p className={`whitespace-pre-line text-[15px] leading-relaxed text-zinc-700 ${long && ! open ? 'line-clamp-4' : ''}`}>{text}</p>
            {long && <button type="button" onClick={() => setOpen(! open)} className="mt-1 min-h-9 text-[13.5px] font-semibold text-brand-700">{open ? 'Show less' : 'Read more'}</button>}
        </div>
    );
}

/** Key details: a coloured picture, a short title, a few words. */
export function DetailRows({ details }) {
    return (
        <div className="space-y-4">
            {details.map((d) => (
                <div key={d.id} className="flex gap-3.5">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${toneOf(d.icon)}`}><Glyph name={d.icon ?? 'info'} className="h-6 w-6" /></span>
                    <div className="min-w-0 flex-1 pt-0.5">
                        <div className="text-[15.5px] font-semibold leading-snug text-zinc-900">{d.title}</div>
                        <Clamp text={d.body} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function Initials({ name, className = 'h-11 w-11 text-[15px]' }) {
    const t = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
    return <span className={`grid shrink-0 place-items-center rounded-full bg-brand-50 font-semibold text-brand-800 ring-1 ring-brand-100 ${className}`}>{t}</span>;
}

/** A small round button with just a picture (edit, move, remove). */
export function Act({ icon, label, onClick, disabled, tone = 'neutral' }) {
    const t = { neutral: 'bg-zinc-100 text-zinc-700 active:bg-zinc-200', danger: 'bg-rose-50 text-rose-600 active:bg-rose-100', brand: 'bg-brand-50 text-brand-700 active:bg-brand-100' }[tone];
    return <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className={`grid h-10 w-10 place-items-center rounded-full disabled:opacity-35 ${t}`}><Glyph name={icon} className="h-5 w-5" /></button>;
}

/** The round + that sits beside a section heading. */
export function AddButton({ onClick, label }) {
    return <button type="button" onClick={onClick} aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-white active:bg-brand-800"><Glyph name="add" weight="bold" className="h-5 w-5" /></button>;
}

/** Heading with a round + at the end. */
export function SectionBar({ title, onAdd, addLabel }) {
    return (
        <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-zinc-500">{title}</h2>
            {onAdd && <AddButton onClick={onAdd} label={addLabel ?? 'Add'} />}
        </div>
    );
}
