import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, Input, PageTitle, Section, Select } from '../../Components/ui';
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
                {info.details.length > 0 && <Section title="Good to know"><div className="space-y-3">{info.details.map((d) => <Card key={d.id}><div className="font-bold text-gray-900">{d.title}</div><p className="mt-1 whitespace-pre-line text-gray-700">{d.body}</p></Card>)}</div></Section>}
                {info.schedules.length > 0 && <Card className="bg-sky-100 !ring-0"><div className="text-sm font-bold uppercase tracking-wider text-sky-800">When we meet</div>{info.schedules.map((s) => <div key={s.id} className="mt-1 text-gray-900">{s.summary}{s.level ? ` (${s.level})` : ''}</div>)}</Card>}
                {hasLevels && <Section title={`Choose your ${word}`}><LevelCards levels={info.levels} value={f.data.level_id} onChange={(v) => f.setData('level_id', v)} error={f.errors.level_id} /></Section>}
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
