import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Glyph from '../../Components/Glyph';
import { TopicGrid } from '../../Components/pickers';
import { Button, Field, Input, Select, Textarea } from '../../Components/ui';

const TOPIC = { academic: 'a-faculty', finance: 'wallet', hostel: 'a-department', programme: 'grid', welfare: 'c-community', discipline: 'shield', other: 'c-general' };
const SHORT = { academic: 'Academic', finance: 'Fees', hostel: 'Hostel', programme: 'Programmes', welfare: 'Welfare', discipline: 'Conduct', other: 'Other' };

const KIND = {
    request: ['ask', 'Ask for something', 'What do you need?', 'e.g. Letter of recommendation', 'Say what you need and when you need it.'],
    complaint: ['warn', 'Report a problem', 'What went wrong?', 'e.g. Hostel water supply', 'Tell us what happened, and where.'],
    feedback: ['idea', 'Share an idea', 'What is your idea?', 'e.g. Weekend library hours', 'Tell us what you think.'],
};

export default function Create({ me, type, categories, programmes }) {
    const f = useForm({ type, category: 'academic', priority: 'normal', subject: '', body: '', contact_phone: me.phone ?? '', programme_id: '', attachments: [] });
    const [editPhone, setEditPhone] = useState(!me.phone);
    const [icon, title, askTitle, ph, hint] = KIND[f.data.type];
    const set = (k) => (e) => f.setData(k, e.target.value);
    return (
        <>
            <Head title={title} />
            <div className="mt-1 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-white"><Glyph name={icon} className="h-6 w-6" /></span>
                <h1 className="text-[22px] font-bold tracking-tight text-zinc-900">{title}</h1>
            </div>

            {!me.student_id && <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">Your account has no registration number yet. Ask Student Affairs to add it before sending.</p>}

            <form onSubmit={(e) => { e.preventDefault(); f.post('/requests', { forceFormData: true }); }} className="mt-5 space-y-5">
                <Field label={askTitle} error={f.errors.subject}><Input value={f.data.subject} onChange={set('subject')} placeholder={ph} /></Field>
                <Field label="More details" hint={hint} error={f.errors.body}><Textarea rows={5} value={f.data.body} onChange={set('body')} /></Field>

                <div>
                    <div className="mb-2 text-sm font-semibold text-zinc-800">About</div>
                    <TopicGrid value={f.data.category} onChange={(v) => f.setData('category', v)} items={Object.entries(categories).map(([k, v]) => [k, SHORT[k] ?? v, TOPIC[k] ?? 'c-general'])} />
                </div>

                {programmes.length > 0 && <Field label="Related programme (optional)"><Select value={f.data.programme_id} onChange={set('programme_id')}><option value="">Not about a programme</option>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>}

                <div className="panel divide-y divide-zinc-100">
                    <button type="button" onClick={() => f.setData('priority', f.data.priority === 'urgent' ? 'normal' : 'urgent')} className="flex min-h-14 w-full items-center gap-3 px-4 text-left">
                        <Glyph name="flag" className={`h-5 w-5 ${f.data.priority === 'urgent' ? 'text-rose-600' : 'text-zinc-400'}`} />
                        <span className="flex-1 text-[15px] font-medium text-zinc-800">It's urgent</span>
                        <span className={`relative h-6 w-11 rounded-full transition ${f.data.priority === 'urgent' ? 'bg-rose-600' : 'bg-zinc-300'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${f.data.priority === 'urgent' ? 'left-[22px]' : 'left-0.5'}`} /></span>
                    </button>
                    <div className="flex min-h-14 items-center gap-3 px-4">
                        <Glyph name="phone" className="h-5 w-5 text-zinc-400" />
                        {editPhone ? <input type="tel" inputMode="tel" value={f.data.contact_phone} onChange={set('contact_phone')} placeholder="Phone number" className="min-h-12 flex-1 border-0 bg-transparent text-[15px] outline-none" />
                            : <><span className="flex-1 text-[15px] text-zinc-800">Call me on <b>{f.data.contact_phone}</b></span><button type="button" onClick={() => setEditPhone(true)} className="text-sm font-semibold text-brand-700">Change</button></>}
                    </div>
                    <label className="flex min-h-14 cursor-pointer items-center gap-3 px-4">
                        <Glyph name="attach" className="h-5 w-5 text-zinc-400" />
                        <span className="flex-1 text-[15px] text-zinc-800">{f.data.attachments.length ? `${f.data.attachments.length} file${f.data.attachments.length > 1 ? 's' : ''} added` : 'Add photos or documents'}</span>
                        <span className="text-xs text-zinc-400">up to 3</span>
                        <input type="file" multiple accept=".pdf,.doc,.docx,image/*" className="sr-only" onChange={(e) => f.setData('attachments', Array.from(e.target.files).slice(0, 3))} />
                    </label>
                </div>
                {(f.errors.attachments || f.errors['attachments.0'] || f.errors.contact_phone) && <p className="text-sm font-medium text-rose-600">{f.errors.attachments || f.errors['attachments.0'] || f.errors.contact_phone}</p>}
                {f.progress && <div className="h-2 overflow-hidden rounded-full bg-zinc-100"><div className="h-full bg-brand-700" style={{ width: `${f.progress.percentage}%` }} /></div>}
                <Button disabled={f.processing} className="w-full"><Glyph name="send" weight="fill" className="h-5 w-5" />Send to Student Affairs</Button>
            </form>
        </>
    );
}
