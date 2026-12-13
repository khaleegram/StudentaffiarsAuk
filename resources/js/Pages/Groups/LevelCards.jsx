import { LineBars } from '../../Components/manage';

/** Choose a level: each option shows its picture (a page of lines when it is Quran-tracked), its words, and a round tick. */
export default function LevelCards({ levels, value, onChange, error }) {
    return (
        <div role="radiogroup" className="divide-y divide-zinc-200/80">
            {levels.filter((l) => l.is_open).map((l, i) => {
                const on = Number(value) === l.id;
                return (
                    <button type="button" role="radio" aria-checked={on} key={l.id} onClick={() => onChange(l.id)}
                        className={`flex w-full items-center gap-3.5 border-l-[3px] py-3.5 pl-3 pr-1 text-left transition ${on ? 'border-brand-600 bg-brand-50' : 'border-transparent'}`}>
                        {l.quran_lines ? <LineBars n={l.quran_lines} /> : <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-semibold ${on ? 'bg-brand-700 text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-300'}`}>{i + 1}</span>}
                        <span className="min-w-0 flex-1">
                            <span className="block text-[16px] font-semibold text-zinc-900">{l.name}</span>
                            {l.portion && <span className="block text-[14px] text-zinc-800">{l.portion}</span>}
                            {l.teacher && <span className="block text-[12.5px] text-zinc-500">{`Teacher: ${l.teacher}`}</span>}
                            {l.note && <span className="mt-0.5 block text-[13px] leading-snug text-zinc-600">{l.note}</span>}
                        </span>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ring-2 ${on ? 'bg-brand-700 ring-brand-700' : 'ring-zinc-300'}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-white" />}</span>
                    </button>
                );
            })}
            {error && <div className="pt-2 text-sm font-medium text-rose-600">{error}</div>}
        </div>
    );
}
