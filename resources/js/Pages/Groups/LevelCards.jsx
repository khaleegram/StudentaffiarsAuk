/** Level cards: tap one to choose. Shows the name, the weekly portion and the teacher. */
export default function LevelCards({ levels, value, onChange, error }) {
    return (
        <div className="space-y-2.5" role="radiogroup">
            {levels.filter((l) => l.is_open).map((l) => {
                const on = Number(value) === l.id;
                return (
                    <button type="button" role="radio" aria-checked={on} key={l.id} onClick={() => onChange(l.id)}
                        className={`flex w-full items-start gap-3 rounded-3xl p-4 text-left ring-2 transition active:scale-[0.99] ${on ? 'bg-emerald-100 ring-emerald-600' : 'bg-white ring-gray-200'}`}>
                        <span className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2 ${on ? 'bg-emerald-600 ring-emerald-600' : 'ring-gray-300'}`}>{on && <span className="h-2.5 w-2.5 rounded-full bg-white" />}</span>
                        <span className="min-w-0">
                            <span className="block text-lg font-bold text-gray-900">{l.name}</span>
                            {l.portion && <span className="block text-gray-800">{l.portion}</span>}
                            {l.teacher && <span className="block text-sm text-gray-500">Teacher: {l.teacher}</span>}
                            {l.note && <span className="mt-1 block text-sm text-gray-600">{l.note}</span>}
                        </span>
                    </button>
                );
            })}
            {error && <div className="text-sm font-medium text-rose-600">{error}</div>}
        </div>
    );
}
