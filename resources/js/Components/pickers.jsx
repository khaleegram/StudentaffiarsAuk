import Glyph from './Glyph';

/* Each kind of choice gets a control that looks like what is being chosen. */

/** A workflow of states with how many sit in each (help requests: Open, In review, Done). */
export function Workflow({ items, value, onChange }) {
    return (
        <div className="panel grid divide-x divide-zinc-100 overflow-hidden" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
            {items.map(([v, label, count]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={`relative px-2 py-2.5 text-center transition active:bg-zinc-50 ${value === v ? 'bg-brand-50' : ''}`}>
                    <span className={`block text-[20px] font-bold tabular-nums leading-none ${value === v ? 'text-brand-800' : 'text-zinc-900'}`}>{count}</span>
                    <span className={`mt-1 block text-[11.5px] ${value === v ? 'font-semibold text-brand-800' : 'text-zinc-500'}`}>{label}</span>
                    {value === v && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-700" />}
                </button>
            ))}
        </div>
    );
}

/** People by role: a round icon each, with a head-count. */
export function RoleCircles({ items, value, onChange }) {
    return (
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
            {items.map(([v, label, count, icon]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className="flex w-[64px] shrink-0 flex-col items-center gap-1.5 active:scale-95">
                    <span className={`relative grid h-12 w-12 place-items-center rounded-full transition ${value === v ? 'bg-brand-700 text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-200'}`}>
                        <Glyph name={icon} className="h-6 w-6" />
                        <span className={`absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10.5px] font-bold ring-2 ring-paper ${value === v ? 'bg-gold-500 text-white' : 'bg-zinc-200 text-zinc-700'}`}>{count}</span>
                    </span>
                    <span className={`text-[11.5px] leading-tight ${value === v ? 'font-semibold text-zinc-900' : 'text-zinc-500'}`}>{label}</span>
                </button>
            ))}
        </div>
    );
}

/** One of a few roles, each explained. */
export function RadioList({ items, value, onChange }) {
    return (
        <div className="panel divide-y divide-zinc-100 overflow-hidden">
            {items.map(([v, title, desc, icon]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={`flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-left active:bg-zinc-50 ${value === v ? 'bg-brand-50' : ''}`}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${value === v ? 'bg-brand-700 text-white' : 'bg-zinc-100 text-zinc-500'}`}><Glyph name={icon} className="h-5 w-5" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-zinc-900">{title}</span><span className="block text-[12.5px] leading-snug text-zinc-500">{desc}</span></span>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${value === v ? 'border-brand-700' : 'border-zinc-300'}`}>{value === v && <span className="h-2.5 w-2.5 rounded-full bg-brand-700" />}</span>
                </button>
            ))}
        </div>
    );
}

/** What a message is about: a small grid of icons, like a launcher. */
export function TopicGrid({ items, value, onChange }) {
    return (
        <div className="grid grid-cols-4 gap-x-2 gap-y-3.5">
            {items.map(([v, label, icon]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className="flex flex-col items-center gap-1.5 active:scale-95">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl transition ${value === v ? 'bg-brand-700 text-white shadow-[0_6px_14px_-6px_rgba(23,76,51,.7)]' : 'bg-white text-brand-700 ring-1 ring-zinc-200'}`}><Glyph name={icon} className="h-6 w-6" /></span>
                    <span className={`text-center text-[11.5px] leading-tight ${value === v ? 'font-semibold text-zinc-900' : 'text-zinc-500'}`}>{label}</span>
                </button>
            ))}
        </div>
    );
}

/** Review states with their own colour: waiting, approved, declined. */
export function DotTabs({ items, value, onChange }) {
    const dot = { gold: 'bg-gold-500', green: 'bg-brand-600', red: 'bg-rose-500', gray: 'bg-zinc-300' };
    return (
        <div className="no-scrollbar flex gap-0.5 overflow-x-auto border-b border-zinc-200">
            {items.map(([v, label, count, tone]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={`-mb-px flex min-h-11 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-[13px] ${value === v ? 'border-brand-700 font-semibold text-zinc-900' : 'border-transparent text-zinc-500'}`}>
                    {tone && <span className={`h-2 w-2 rounded-full ${dot[tone]}`} />}{label}{count !== undefined && <span className="text-zinc-400">{count}</span>}
                </button>
            ))}
        </div>
    );
}

/** Plain underlined tabs for switching what a page shows. */
export function UnderTabs({ items, value, onChange }) {
    return (
        <div className="flex border-b border-zinc-200">
            {items.map(([v, label, count]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className={`-mb-px flex min-h-11 flex-1 items-center justify-center gap-1.5 border-b-2 text-[14px] ${value === v ? 'border-brand-700 font-semibold text-zinc-900' : 'border-transparent text-zinc-500'}`}>
                    {label}{count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-white">{count}</span>}
                </button>
            ))}
        </div>
    );
}

/** Days of the week as seven small circles. */
export function DayDots({ value, onChange }) {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const order = [1, 2, 3, 4, 5, 6, 0];   // Monday first; 0 = Sunday
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return (
        <div className="flex justify-between gap-1.5">
            {order.map((d, i) => (
                <button key={d} type="button" onClick={() => onChange(d)} aria-pressed={value.includes(d)} aria-label={names[d]} className={`grid h-11 w-11 place-items-center rounded-full text-[14px] font-semibold transition active:scale-95 ${value.includes(d) ? 'bg-brand-700 text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-300'}`}>{days[i]}</button>
            ))}
        </div>
    );
}

/** Kinds of group: a round icon each, scrolling sideways. */
export function KindIcons({ items, value, onChange, prefix }) {
    return (
        <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4">
            {items.map(([v, label, icon]) => (
                <button key={v} type="button" onClick={() => onChange(v)} aria-pressed={value === v} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5 active:scale-95">
                    <span className={`grid h-11 w-11 place-items-center rounded-full transition ${value === v ? 'bg-brand-700 text-white' : 'bg-white text-brand-700 ring-1 ring-zinc-200'}`}><Glyph name={icon ?? `${prefix}-${v}`} className="h-[22px] w-[22px]" /></span>
                    <span className={`line-clamp-2 text-center text-[11px] leading-tight ${value === v ? 'font-semibold text-zinc-900' : 'text-zinc-500'}`}>{label}</span>
                </button>
            ))}
        </div>
    );
}
