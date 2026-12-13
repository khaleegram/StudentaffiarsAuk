import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Avatar, Badge, Button, Card, Empty, Icon, List, PageTitle, Row, Section } from '../../Components/ui';
import Glyph from '../../Components/Glyph';
import QuranListen from '../../Components/QuranListen';
import QuranStart from '../../Components/QuranStart';
import LevelCards from './LevelCards';

const base = (kind, id) => `/groups/${kind}/${id}`;


const RESULT = { passed: 'Passed', repeat: 'Repeat', absent: 'Absent', excused: 'Excused' };

/** The member's own place in the Quran: this week's portion, with a button that opens it in the reader. */
function MyPortion({ quran, url }) {
    const { quranAudio } = usePage().props;
    const [listen, setListen] = useState(false);
    const f = useForm({ quran_surah: '', quran_ayah: '', quran_direction: 'forward' });
    if (! quran.tracked) {
        if (quran.untracked_level) return null;   // reading-only levels (like Tilawa) have nothing to show
        return (
            <Section title="Where do you start in the Quran?">
                <form onSubmit={(e) => { e.preventDefault(); f.post(`${url}/quran/start`, { preserveScroll: true }); }} className="space-y-3">
                    <QuranStart surahs={quran.surahs} data={f.data} set={f.setData} errors={f.errors} />
                    <Button disabled={f.processing} className="w-full">Save my starting place</Button>
                </form>
            </Section>
        );
    }
    const p = quran.portion;
    return (
        <Section title="My Quran portion">
            <div className="panel overflow-hidden">
                {quran.finished || ! p ? (
                    <div className="p-4"><div className="text-[17px] font-semibold text-zinc-900">Maa shaa Allah, you finished!</div><p className="mt-1 text-[14px] text-zinc-600">You reached the end of the Quran. Your ustaz will set your next place.</p></div>
                ) : (
                    <div className="flex items-center gap-3 p-4">
                        <div className="min-w-0 flex-1">
                            <div className="text-[12px] font-medium uppercase tracking-wide text-zinc-500">Next time you recite</div>
                            <div className="mt-0.5 truncate text-[20px] font-semibold tracking-tight text-zinc-900">{p.label}</div>
                            <div className="text-[13px] text-zinc-500">{`about ${Math.round(p.lines)} lines · going ${quran.direction === 'backward' ? 'backwards' : 'forwards'}`}</div>
                        </div>
                        <div className="flex shrink-0 flex-col gap-2">
                            <button onClick={() => setListen(true)} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-brand-700 px-4 text-[14px] font-semibold text-white active:bg-brand-800"><Glyph name="listen" weight="fill" className="h-4 w-4" />Listen</button>
                            <Link href={`/quran?s=${p.surah}&from=${p.from}&to=${p.to}`} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-semibold text-brand-800 ring-1 ring-zinc-300 active:bg-zinc-50"><Icon name="book" className="h-4 w-4" />Read</Link>
                        </div>
                    </div>
                )}
                {quran.last && (
                    <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/70 px-4 py-2.5 text-[13px] text-zinc-600">
                        <span className="min-w-0 truncate">{`Last: ${quran.last.label}`}</span>
                        <span className={`shrink-0 font-semibold ${quran.last.result === 'passed' ? 'text-brand-700' : quran.last.result === 'repeat' ? 'text-gold-700' : 'text-rose-600'}`}>{RESULT[quran.last.result] ?? quran.last.result}</span>
                    </div>
                )}
                {quran.missed >= 2 && <div className="border-t border-amber-100 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900">{`You've missed ${quran.missed} meetings. Your place is kept; it only moves when you attend.`}</div>}
            </div>
            {listen && p && <QuranListen cfg={quranAudio} s={p.surah} from={p.from} to={p.to} onClose={() => setListen(false)} />}
        </Section>
    );
}

/** Long text stays short until the reader asks for the rest. */
function Clamp({ text }) {
    const [open, setOpen] = useState(false);
    const long = text.length > 230;
    return (
        <div>
            <p className={`whitespace-pre-line text-[15px] leading-relaxed text-zinc-700 ${long && ! open ? 'line-clamp-4' : ''}`}>{text}</p>
            {long && <button onClick={() => setOpen(! open)} className="mt-1 min-h-9 text-[13.5px] font-semibold text-brand-700">{open ? 'Show less' : 'Read more'}</button>}
        </div>
    );
}

/** One rung of the ladder of levels: a numbered dot on a line, so the order reads as a climb. */
function Ladder({ levels, mineId, label }) {
    return (
        <ol className="relative">
            {levels.map((l, i) => {
                const you = mineId === l.id;
                return (
                    <li key={l.id} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                        {i < levels.length - 1 && <span aria-hidden="true" className="absolute left-[17px] top-9 bottom-0 w-px bg-zinc-200" />}
                        <span className={`z-[1] grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-semibold ${you ? 'bg-brand-700 text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-300'}`}>{you ? <Icon name="check" className="h-[18px] w-[18px]" /> : i + 1}</span>
                        <div className={`min-w-0 flex-1 rounded-xl p-3.5 ${you ? 'bg-brand-50 ring-1 ring-brand-200' : 'panel'}`}>
                            <div className="flex items-baseline justify-between gap-2">
                                <div className="text-[16px] font-semibold text-zinc-900">{l.name}</div>
                                {you && <span className="shrink-0 text-[12px] font-semibold text-brand-700">You are here</span>}
                            </div>
                            {l.portion && <div className="mt-0.5 text-[14.5px] text-zinc-700">{l.portion}</div>}
                            {l.teacher && <div className="mt-1 text-[12.5px] text-zinc-500">{`Teacher: ${l.teacher}`}</div>}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

export default function Show({ kind, group: g, leaders, clubs, programmes, mine, canManage, canLead, tools, info, needsJoinForm, attendance, quran }) {
    const { auth } = usePage().props;
    const [changing, setChanging] = useState(false);
    const isClub = kind === 'clubs';
    const join = () => router.post(`${base(kind, g.id)}/join`, {}, { preserveScroll: true });
    const leave = () => confirm(`Leave ${g.name}?`) && router.delete(`${base(kind, g.id)}/join`, { preserveScroll: true });
    return (
        <>
            <Head title={g.name} />
            <PageTitle title="" back={isClub ? '/groups?tab=clubs' : '/groups'} />
            <div className="-mt-3">
                {g.status !== 'active' && <Card className="mb-4 bg-amber-100 !ring-0"><div className="font-bold text-amber-800">{g.status === 'pending' ? 'Waiting for approval' : 'This group is suspended'}</div><div className="text-sm text-amber-900">{g.status === 'pending' ? 'Student Affairs is checking it. You will get an alert once it is live.' : 'Contact Student Affairs for details.'}</div></Card>}
                <div className="overflow-hidden rounded-2xl bg-brand-800 p-5 text-white shadow-[0_14px_30px_-16px_rgba(8,33,26,.8)]">
                    {g.parent && <Link href={`/groups/associations/${g.parent.id}`} className="mb-3 inline-block text-[11.5px] font-semibold uppercase tracking-wider text-gold-300">{`Part of ${g.parent.name}`}</Link>}
                    <div className="flex items-center gap-4">
                        <Avatar name={g.name} logo={g.logo} size="h-16 w-16" text="text-xl" />
                        <div className="min-w-0">
                            <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.02em]">{g.name}</h1>
                            {g.motto && <p className="mt-0.5 text-[13.5px] italic text-white/70">“{g.motto}”</p>}
                        </div>
                    </div>
                    <dl className="mt-5 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4 text-center">
                        <div className="px-1"><dt className="text-[11px] font-medium uppercase tracking-wider text-white/55">Members</dt><dd className="mt-1 text-[19px] font-semibold tabular-nums">{g.members}</dd></div>
                        <div className="px-1"><dt className="text-[11px] font-medium uppercase tracking-wider text-white/55">Type</dt><dd className="mt-1 text-[14px] font-semibold leading-tight">{g.label}</dd></div>
                        <div className="px-1"><dt className="text-[11px] font-medium uppercase tracking-wider text-white/55">Joining</dt><dd className="mt-1 line-clamp-2 text-[13px] font-semibold leading-tight">{g.join_label}</dd></div>
                    </dl>
                </div>

                <div className="mt-3">
                    {g.status === 'active' && !mine && !auth.user && (g.join_policy === 'invite' ? <p className="text-center text-sm font-semibold text-zinc-500">Joining is by invitation only.</p> : <div className="space-y-2"><Button href="/register" className="w-full">Create account to join</Button><p className="text-center text-[13px] text-zinc-500">Already have one? <Link href="/login" className="font-semibold text-brand-700">Sign in</Link></p></div>)}
                    {g.status === 'active' && !mine && auth.user && (g.join_policy === 'invite' ? <p className="text-center text-sm font-semibold text-zinc-500">Joining is by invitation only.</p> : (needsJoinForm ? <Button href={`${base(kind, g.id)}/join`} className="w-full">Join</Button> : <Button onClick={join} className="w-full">Join now</Button>))}
                    {mine?.status === 'pending' && (
                        <div className="panel flex items-center gap-3 p-3.5">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-700"><Icon name="clock" className="h-5 w-5" /></span>
                            <div className="min-w-0 flex-1 text-[14px] font-semibold text-zinc-900">Request sent. Waiting for the leaders.</div>
                            <button onClick={leave} className="min-h-10 shrink-0 text-[13px] font-semibold text-zinc-500">Cancel request</button>
                        </div>
                    )}
                    {mine?.status === 'active' && (
                        <div className="panel flex items-center gap-3 p-3.5">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon name="check" className="h-5 w-5" /></span>
                            <div className="min-w-0 flex-1">
                                <div className="text-[14.5px] font-semibold text-zinc-900">{mine.executive ? `You lead this group · ${mine.position}` : 'You are a member'}</div>
                                {mine.level && <div className="text-[13px] text-zinc-600">{info.level_label}: {mine.level}</div>}
                                {attendance && <div className="text-[12.5px] text-zinc-500">You came {attendance.came} of the last {attendance.of} meetings</div>}
                            </div>
                            <button onClick={leave} className="min-h-10 shrink-0 text-[13px] font-semibold text-zinc-500">Leave group</button>
                        </div>
                    )}
                </div>

                {quran && <MyPortion quran={quran} url={base(kind, g.id)} />}

                {canManage && (
                    <Section title="Manage">
                        <div className="flex flex-wrap gap-x-7 gap-y-4">
                            {[
                                tools.includes('attendance') && ['Attendance', `${base(kind, g.id)}/attendance`, 'check'],
                                tools.includes('quran') && ['Progress', `${base(kind, g.id)}/progress`, 'book'],
                                ['People', `${base(kind, g.id)}/members`, 'users'],
                                ['Set up', `${base(kind, g.id)}/tools`, 'gear'],
                                ['Edit', `${base(kind, g.id)}/edit`, 'file'],
                                !isClub && canLead && ['Add a club', `/clubs/new?association=${g.id}`, 'plus'],
                            ].filter(Boolean).map(([label, href, icon]) => (
                                <Link key={label} href={href} className="flex flex-col items-center gap-1.5">
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name={icon} className="h-5 w-5" /></span>
                                    <span className="text-[12px] font-medium text-zinc-700">{label}</span>
                                </Link>
                            ))}
                        </div>
                    </Section>
                )}

                {info.schedules.length > 0 && (
                    <Section title="When we meet">
                        <div className="space-y-2.5">
                            {info.schedules.map((m) => (
                                <div key={m.id} className="panel flex overflow-hidden">
                                    <span aria-hidden="true" className="w-1.5 shrink-0 bg-gold-300" />
                                    <div className="flex min-w-0 flex-1 items-center gap-3.5 py-3.5 pl-3.5 pr-4">
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-700 ring-1 ring-gold-200"><Icon name="calendar" className="h-5 w-5" /></span>
                                        <div className="min-w-0">
                                            <div className="text-[16px] font-semibold leading-snug text-zinc-900">{m.summary}</div>
                                            <div className="text-[13px] text-zinc-500">{[m.title, m.venue, m.level].filter(Boolean).join(' · ')}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Section>
                )}

                {g.about && <Section title="About"><Clamp text={g.about} /></Section>}

                {info.details.map((d) => (
                    <Section key={d.id} title={d.title}>
                        <div className="rounded-xl border-l-4 border-gold-400 bg-gold-50/70 p-4 ring-1 ring-gold-100"><Clamp text={d.body} /></div>
                    </Section>
                ))}

                {info.levels.length > 0 && (
                    <Section title={`${info.level_label}s`}>
                        {mine?.status === 'active' && info.level_choice === 'student' ? (
                            changing
                                ? <LevelCards levels={info.levels} value={mine.level_id} onChange={(id) => { router.post(`${base(kind, g.id)}/my-level`, { level_id: id }, { preserveScroll: true, onSuccess: () => setChanging(false) }); }} />
                                : <><Ladder levels={info.levels} mineId={mine.level_id} /><button onClick={() => setChanging(true)} className="mt-3 min-h-11 text-sm font-semibold text-brand-700">Change my {info.level_label.toLowerCase()}</button></>
                        ) : <Ladder levels={info.levels} mineId={mine?.level_id} />}
                    </Section>
                )}

                <Section title="Leadership">
                    {leaders.length ? (
                        <div className="grid grid-cols-3 gap-x-2 gap-y-5">
                            {leaders.map((l) => (
                                <div key={l.id} className="flex flex-col items-center text-center">
                                    <Avatar name={l.name} size="h-16 w-16" text="text-xl" />
                                    <div className="mt-2 text-[13.5px] font-semibold leading-tight text-zinc-900">{l.name}</div>
                                    <div className="text-[12px] leading-tight text-zinc-500">{l.position}</div>
                                </div>
                            ))}
                        </div>
                    ) : <Empty icon="user" title="No leaders listed yet" />}
                    {g.coordinator && <p className="mt-4 text-sm text-gray-600">Coordinator: <span className="font-bold text-gray-900">{g.coordinator}</span></p>}
                </Section>

                {(g.meeting || g.email || g.phone || g.founded) && (
                    <Section title="Details">
                        {(g.email || g.phone) && (
                            <div className="mb-3 flex gap-6">
                                {g.email && <a href={`mailto:${g.email}`} className="flex flex-col items-center gap-1.5"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name="send" className="h-5 w-5" /></span><span className="text-[12px] font-medium text-zinc-700">Email</span></a>}
                                {g.phone && <a href={`tel:${g.phone}`} className="flex flex-col items-center gap-1.5"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name="chat" className="h-5 w-5" /></span><span className="text-[12px] font-medium text-zinc-700">Call</span></a>}
                            </div>
                        )}
                        <div className="space-y-1 text-[13.5px] text-zinc-600">
                            {g.meeting && <div className="whitespace-pre-line">{g.meeting}</div>}
                            {g.founded && <div>Founded {g.founded}</div>}
                        </div>
                    </Section>
                )}

                {!isClub && clubs.length > 0 && <Section title="Clubs under this association"><List>{clubs.map((c) => <Row key={c.id} href={`/groups/clubs/${c.id}`} icon="heart" tone="violet" title={c.name} meta={`${c.label} · ${c.members} member${c.members === 1 ? '' : 's'}`} />)}</List></Section>}

                <Section title="Programmes and events">
                    {programmes.length ? <List>{programmes.map((p) => <Row key={p.id} href={`/programmes/${p.id}`} icon="grid" tone="emerald" title={p.title} meta={p.when} />)}</List> : <Empty icon="calendar" title="Nothing scheduled" hint="Programmes run by this group will show here." />}
                </Section>
            </div>
        </>
    );
}
