import { Head, Link, useForm } from '@inertiajs/react';
import Glyph from '../../Components/Glyph';
import { Badge, Button, Field, Icon, Select, Textarea } from '../../Components/ui';

const STAGES = [['open', 'Sent'], ['in_review', 'Being looked at'], ['resolved', 'Closed']];

export default function Show({ item, canRespond }) {
    const f = useForm({ response: item.response ?? '', status: 'resolved' });
    const at = Math.max(0, STAGES.findIndex(([k]) => k === item.status));
    return (
        <>
            <Head title={item.subject} />
            <Link href="/requests" className="-ml-1 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-zinc-500"><Glyph name="chevron" weight="bold" className="h-3.5 w-3.5 rotate-180" />{canRespond ? 'Requests' : 'Help'}</Link>

            {canRespond && (
                <div className="panel mb-4 flex items-center gap-3 p-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-700 text-[15px] font-bold text-white">{item.from.trim().charAt(0).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-zinc-900">{item.from}</span>
                        <span className="block text-[13px] text-zinc-500">{item.reg_no || 'No reg. number'}{item.phone && <> · <a className="font-medium text-brand-700" href={`tel:${item.phone}`}>{item.phone}</a></>}</span>
                        <span className="block truncate text-[13px] text-zinc-400">{item.email}</span>
                    </span>
                    {item.priority === 'urgent' && <Badge tone="rose">Urgent</Badge>}
                </div>
            )}

            <h1 className="mt-1 text-[21px] font-bold leading-tight tracking-tight text-zinc-900">{item.subject}</h1>
            <p className="mt-1 text-[13px] text-zinc-500">{item.category}{item.programme && ` · ${item.programme}`} · {item.when}{!canRespond && item.priority === 'urgent' && ' · Urgent'}</p>

            <div className="mt-4 flex items-center">
                {STAGES.map(([k, l], i) => (
                    <div key={k} className="flex flex-1 items-center last:flex-none">
                        <span className="flex flex-col items-center gap-1">
                            <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${i <= at ? 'bg-brand-700 text-white' : 'bg-zinc-200 text-zinc-500'}`}>{i < at || item.status === 'resolved' ? <Glyph name="check" weight="fill" className="h-4 w-4" /> : i + 1}</span>
                            <span className={`text-[11px] font-medium ${i <= at ? 'text-zinc-800' : 'text-zinc-400'}`}>{l}</span>
                        </span>
                        {i < STAGES.length - 1 && <span className={`mx-1 mb-4 h-0.5 flex-1 rounded ${i < at ? 'bg-brand-700' : 'bg-zinc-200'}`} />}
                    </div>
                ))}
            </div>

            <div className="mt-5 space-y-3">
                <div className="ml-10 rounded-2xl rounded-tr-md bg-brand-700 px-4 py-3 text-white">
                    <p className="whitespace-pre-line text-[15px] leading-relaxed">{item.body}</p>
                    {item.files?.length > 0 && <div className="mt-2 space-y-1 border-t border-white/20 pt-2">{item.files.map((x) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-white/90 underline-offset-2 hover:underline"><Icon name="file" className="h-4 w-4" /><span className="truncate">{x.name}</span></a>)}</div>}
                </div>
                {item.response ? (
                    <div className="mr-10">
                        <div className="mb-1 ml-1 text-xs font-semibold text-zinc-500">Student Affairs</div>
                        <div className="panel rounded-2xl rounded-tl-md px-4 py-3"><p className="whitespace-pre-line text-[15px] leading-relaxed text-zinc-800">{item.response}</p></div>
                    </div>
                ) : !canRespond && <p className="rounded-xl bg-gold-50 px-3.5 py-2.5 text-center text-sm font-medium text-gold-800">Sent. You'll get an alert when Student Affairs replies.</p>}
            </div>

            {canRespond && (
                <form onSubmit={(e) => { e.preventDefault(); f.post(`/requests/${item.id}/respond`); }} className="mt-6 space-y-4">
                    <Field label="Your reply" error={f.errors.response}><Textarea rows={5} value={f.data.response} onChange={(e) => f.setData('response', e.target.value)} /></Field>
                    <Field label="Then mark it as"><Select value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}><option value="resolved">Closed</option><option value="in_review">Still being looked at</option></Select></Field>
                    <Button disabled={f.processing} className="w-full"><Glyph name="send" weight="fill" className="h-5 w-5" />Send reply</Button>
                </form>
            )}
        </>
    );
}
