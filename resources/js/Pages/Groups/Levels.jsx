import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Empty, Field, Input, PageTitle, Segmented, Textarea } from '../../Components/ui';
import Glyph from '../../Components/Glyph';
import Sheet from '../../Components/Sheet';
import { Act, LineBars, SectionBar } from '../../Components/manage';

function LevelForm({ initial, onDone, url, method, label, quran }) {
    const f = useForm(initial);
    const submit = (e) => { e.preventDefault(); f[method](url, { preserveScroll: true, onSuccess: () => { if (method === 'post') f.reset(); onDone?.(); } }); };
    return (
        <form onSubmit={submit} className="space-y-3">
            <Field label="Name" error={f.errors.name}><Input value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} placeholder="e.g. Basic" /></Field>
            <Field label="What do they do each week? (optional)" hint="e.g. 5 lines of hadda, or 1 hizb" error={f.errors.portion}><Input value={f.data.portion} onChange={(e) => f.setData('portion', e.target.value)} /></Field>
            {quran && (
                <Field label="Lines of the Quran each meeting (optional)" hint="Leave empty if this group isn't tracked. A page has 15 lines, so 5 lines is a third of a page." error={f.errors.quran_lines}>
                    <Input type="number" inputMode="numeric" min="1" value={f.data.quran_lines} onChange={(e) => f.setData('quran_lines', e.target.value)} />
                </Field>
            )}
            <Field label="Teacher (optional)" error={f.errors.teacher}><Input value={f.data.teacher} onChange={(e) => f.setData('teacher', e.target.value)} /></Field>
            <Field label="Short note (optional)" error={f.errors.note}><Textarea rows={2} value={f.data.note} onChange={(e) => f.setData('note', e.target.value)} /></Field>
            <label className="flex min-h-12 items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={f.data.is_open} onChange={(e) => f.setData('is_open', e.target.checked)} className="h-5 w-5 rounded" />Students can choose this when joining</label>
            <div className="flex gap-2">
                <Button disabled={f.processing} className="flex-1">{label}</Button>
                {onDone && <Button type="button" variant="soft" onClick={onDone}>Cancel</Button>}
            </div>
        </form>
    );
}

export default function Levels({ kind, group, levels, quran }) {
    const base = `/groups/${kind}/${group.id}`;
    const s = useForm({ level_label: group.level_label, level_choice: group.level_choice });
    const [sheet, setSheet] = useState(null);   // null | 'settings' | 'new' | a level
    const word = group.level_label;
    const move = (l, direction) => router.post(`${base}/levels/${l.id}/move`, { direction }, { preserveScroll: true });
    const close = () => setSheet(null);
    return (
        <>
            <Head title="Levels" />
            <PageTitle title="Levels" back={`${base}/tools`} subtitle={group.name} />

            <button type="button" onClick={() => setSheet('settings')} className="flex w-full items-center gap-3 border-y border-zinc-200/80 py-3 text-left">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-100 text-sky-800"><Glyph name="gear" className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold text-zinc-900">{`Called "${word}"`}</span>
                    <span className="block text-[12.5px] text-zinc-500">{group.level_choice === 'student' ? 'Students choose their own' : 'Leaders place students'}</span>
                </span>
                <span className="text-[13px] font-semibold text-brand-700">Change</span>
            </button>

            <div className="mt-6">
                <SectionBar title={`Your ${word.toLowerCase()}s`} onAdd={() => setSheet('new')} addLabel={`Add a ${word.toLowerCase()}`} />
                {levels.length ? (
                    <ol className="relative">
                        {levels.map((l, i) => (
                            <li key={l.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                                {i < levels.length - 1 && <span aria-hidden="true" className="absolute left-[17px] top-9 bottom-0 w-px bg-zinc-200" />}
                                <span className="z-[1] grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[14px] font-semibold text-zinc-600 ring-1 ring-zinc-300">{i + 1}</span>
                                <div className="min-w-0 flex-1 pt-1">
                                    <div className="flex items-start gap-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="text-[16px] font-semibold text-zinc-900">{l.name}</div>
                                            {l.portion && <div className="text-[14px] text-zinc-700">{l.portion}</div>}
                                            {l.teacher && <div className="text-[12.5px] text-zinc-500">{`Teacher: ${l.teacher}`}</div>}
                                            <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-zinc-500"><Glyph name="users" className="h-4 w-4" />{`${l.members} ${l.members === 1 ? 'member' : 'members'}`}{! l.is_open && <span className="text-amber-700">· Placed by leaders</span>}</div>
                                        </div>
                                        {l.quran_lines ? <LineBars n={l.quran_lines} /> : null}
                                    </div>
                                    <div className="mt-2 flex gap-2">
                                        <Act icon="edit" label="Edit" onClick={() => setSheet(l)} />
                                        <Act icon="up" label="Move up" disabled={i === 0} onClick={() => move(l, 'up')} />
                                        <Act icon="down" label="Move down" disabled={i === levels.length - 1} onClick={() => move(l, 'down')} />
                                        <Act icon="trash" label="Remove" tone="danger" onClick={() => confirm(`Remove ${l.name}? Members keep their place but lose this ${word.toLowerCase()}.`) && router.delete(`${base}/levels/${l.id}`, { preserveScroll: true })} />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ol>
                ) : <Empty icon="users" title={`No ${word.toLowerCase()}s yet`} hint="Tap + to add the first one." />}
            </div>

            {sheet === 'settings' && (
                <Sheet onClose={close}>
                    <h2 className="text-[18px] font-semibold text-zinc-900">What do you call them?</h2>
                    <div className="mt-4 space-y-4">
                        <Field label="Name for each one" hint="For example Level, Class, Halaqa or Team." error={s.errors.level_label}><Input value={s.data.level_label} onChange={(e) => s.setData('level_label', e.target.value)} /></Field>
                        <div>
                            <div className="mb-1.5 text-sm font-semibold text-gray-700">Who picks?</div>
                            <Segmented options={[['student', 'Students choose'], ['leader', 'Leaders place them']]} value={s.data.level_choice} onChange={(v) => s.setData('level_choice', v)} />
                        </div>
                        <Button type="button" disabled={s.processing} onClick={() => s.post(`${base}/levels/settings`, { preserveScroll: true, onSuccess: close })} className="w-full">Save</Button>
                    </div>
                </Sheet>
            )}
            {sheet === 'new' && (
                <Sheet onClose={close} tall>
                    <h2 className="mb-4 text-[18px] font-semibold text-zinc-900">{`Add a ${word.toLowerCase()}`}</h2>
                    <LevelForm initial={{ name: '', portion: '', quran_lines: '', teacher: '', note: '', is_open: true }} quran={quran} url={`${base}/levels`} method="post" label="Add" onDone={close} />
                </Sheet>
            )}
            {sheet && typeof sheet === 'object' && (
                <Sheet onClose={close} tall>
                    <h2 className="mb-4 text-[18px] font-semibold text-zinc-900">{sheet.name}</h2>
                    <LevelForm initial={{ name: sheet.name, portion: sheet.portion ?? '', quran_lines: sheet.quran_lines ?? '', teacher: sheet.teacher ?? '', note: sheet.note ?? '', is_open: sheet.is_open }} quran={quran} url={`${base}/levels/${sheet.id}`} method="put" label="Save" onDone={close} />
                </Sheet>
            )}
        </>
    );
}
