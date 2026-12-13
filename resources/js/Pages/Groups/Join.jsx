import { Head, useForm } from '@inertiajs/react';
import { Button, Field, Input, PageTitle, Section, Select } from '../../Components/ui';
import { DetailRows, Meetings } from '../../Components/manage';
import QuranStart from '../../Components/QuranStart';
import LevelCards from './LevelCards';

export default function Join({ kind, group, info, questions, quran, surahs }) {
    const base = `/groups/${kind}/${group.id}`;
    const hasLevels = info.levels.some((l) => l.is_open) && info.level_choice === 'student';
    const f = useForm({ level_id: '', answers: {}, quran_surah: '', quran_ayah: '', quran_direction: 'forward' });
    const setAnswer = (id, v) => f.setData('answers', { ...f.data.answers, [id]: v });
    const word = info.level_label.toLowerCase();
    return (
        <>
            <Head title={`Join ${group.name}`} />
            <PageTitle title={`Join ${group.name}`} back={base} subtitle="Just a few quick things." />
            <form onSubmit={(e) => { e.preventDefault(); f.post(`${base}/join`); }} className="space-y-5">
                {info.schedules.length > 0 && <div className="-mx-4 bg-gold-100/60 px-4 pb-4 pt-4"><Section title="When we meet" className=""><Meetings schedules={info.schedules} /></Section></div>}
                {info.details.length > 0 && <Section title="Good to know"><DetailRows details={info.details} /></Section>}
                {hasLevels && <div className="-mx-4 bg-brand-50 px-4 pb-3 pt-4"><Section title={`Choose your ${word}`} className=""><LevelCards levels={info.levels} value={f.data.level_id} onChange={(v) => f.setData('level_id', v)} error={f.errors.level_id} /></Section></div>}
                {quran && <Section title="Where do you start in the Quran?"><QuranStart surahs={surahs} data={f.data} set={f.setData} errors={f.errors} /></Section>}
                {questions.length > 0 && (
                    <Section title="A few questions">
                        <div className="space-y-4">
                            {questions.map((q) => (
                                <Field key={q.id} label={`${q.question}${q.required ? '' : ' (optional)'}`} error={f.errors[`answers.${q.id}`]}>
                                    {q.type === 'choice'
                                        ? <Select value={f.data.answers[q.id] ?? ''} onChange={(e) => setAnswer(q.id, e.target.value)}><option value="">Choose one</option>{q.options.map((o) => <option key={o} value={o}>{o}</option>)}</Select>
                                        : <Input value={f.data.answers[q.id] ?? ''} onChange={(e) => setAnswer(q.id, e.target.value)} />}
                                </Field>
                            ))}
                        </div>
                    </Section>
                )}
                <Button disabled={f.processing} className="w-full">Join now</Button>
            </form>
        </>
    );
}
