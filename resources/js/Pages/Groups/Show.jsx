import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Avatar, Badge, Button, Card, Empty, Icon, List, PageTitle, Row, Section } from '../../Components/ui';
import LevelCards from './LevelCards';

const base = (kind, id) => `/groups/${kind}/${id}`;

export default function Show({ kind, group: g, leaders, clubs, programmes, mine, canManage, canLead, tools, info, needsJoinForm, attendance }) {
    const [changing, setChanging] = useState(false);
    const isClub = kind === 'clubs';
    const join = () => router.post(`${base(kind, g.id)}/join`, {}, { preserveScroll: true });
    const leave = () => confirm(`Leave ${g.name}?`) && router.delete(`${base(kind, g.id)}/join`, { preserveScroll: true });
    return (
        <>
            <Head title={g.name} />
            <PageTitle title="" back={isClub ? '/groups?tab=clubs' : '/groups'} />
            <div className="-mt-6">
                {g.status !== 'active' && <Card className="mb-4 bg-amber-100 !ring-0"><div className="font-bold text-amber-800">{g.status === 'pending' ? 'Waiting for approval' : 'This group is suspended'}</div><div className="text-sm text-amber-900">{g.status === 'pending' ? 'Student Affairs is checking it. You will get an alert once it is live.' : 'Contact Student Affairs for details.'}</div></Card>}
                <Card className="text-center">
                    <div className="mx-auto w-fit"><Avatar name={g.name} logo={g.logo} size="h-20 w-20" text="text-2xl" /></div>
                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">{g.name}</h1>
                    {g.motto && <p className="mt-1 italic text-gray-500">“{g.motto}”</p>}
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        <Badge tone={isClub ? 'violet' : 'indigo'}>{g.label}</Badge>
                        {g.parent && <Link href={`/groups/associations/${g.parent.id}`}><Badge tone="sky">Part of {g.parent.name}</Badge></Link>}
                        <Badge tone="gray">{g.members} member{g.members === 1 ? '' : 's'}</Badge>
                    </div>
                    <div className="mt-5">
                        {g.status === 'active' && !mine && (g.join_policy === 'invite' ? <p className="text-sm font-semibold text-gray-500">Joining is by invitation only.</p> : (needsJoinForm ? <Button href={`${base(kind, g.id)}/join`} className="w-full">{g.join_policy === 'open' ? 'Join' : 'Ask to join'}</Button> : <Button onClick={join} className="w-full">{g.join_policy === 'open' ? 'Join now' : 'Ask to join'}</Button>))}
                        {mine?.status === 'pending' && <div className="space-y-2"><Badge tone="amber">Request sent. Waiting for the leaders.</Badge><div><button onClick={leave} className="min-h-10 text-sm font-semibold text-gray-500">Cancel request</button></div></div>}
                        {mine?.status === 'active' && <div className="space-y-1"><Badge tone="emerald">{mine.executive ? `You lead this group · ${mine.position}` : 'You are a member'}</Badge>{mine.level && <div className="pt-1 text-lg font-bold text-gray-900">{info.level_label}: {mine.level}</div>}{attendance && <div className="text-sm font-semibold text-gray-600">You came {attendance.came} of the last {attendance.of} meetings</div>}<div><button onClick={leave} className="min-h-10 text-sm font-semibold text-gray-500">Leave group</button></div></div>}
                    </div>
                </Card>

                {canManage && (
                    <Section title="Manage">
                        <div className="grid grid-cols-2 gap-3">
                            {tools.includes('attendance') && <Button href={`${base(kind, g.id)}/attendance`} variant="primary" className="col-span-2"><Icon name="check" className="h-5 w-5" />Take attendance</Button>}
                            <Button href={`${base(kind, g.id)}/members`} variant="amber"><Icon name="users" className="h-5 w-5" />People</Button>
                            <Button href={`${base(kind, g.id)}/tools`} variant="indigo">Set up</Button>
                            <Button href={`${base(kind, g.id)}/edit`} variant="soft" className="col-span-2">Edit details</Button>
                            {!isClub && canLead && <Button href={`/clubs/new?association=${g.id}`} variant="outline" className="col-span-2"><Icon name="plus" className="h-5 w-5" />Start a club under this association</Button>}
                        </div>
                    </Section>
                )}

                {g.about && <Section title="About"><Card><p className="whitespace-pre-line leading-relaxed text-gray-800">{g.about}</p></Card></Section>}

                {info.schedules.length > 0 && (
                    <Section title="When we meet">
                        <List>{info.schedules.map((m) => <Row key={m.id} icon="calendar" tone="sky" title={m.title} meta={`${m.summary}${m.venue ? ` · ${m.venue}` : ''}${m.level ? ` · ${m.level}` : ''}`} />)}</List>
                    </Section>
                )}

                {info.details.map((d) => <Section key={d.id} title={d.title}><Card><p className="whitespace-pre-line leading-relaxed text-gray-800">{d.body}</p></Card></Section>)}

                {info.levels.length > 0 && (
                    <Section title={`${info.level_label}s`}>
                        {mine?.status === 'active' && info.level_choice === 'student' ? (
                            <>
                                {changing ? <LevelCards levels={info.levels} value={mine.level_id} onChange={(id) => { router.post(`${base(kind, g.id)}/my-level`, { level_id: id }, { preserveScroll: true, onSuccess: () => setChanging(false) }); }} />
                                    : <><div className="space-y-2.5">{info.levels.map((l) => <Card key={l.id} className={mine.level_id === l.id ? '!bg-emerald-100 !ring-emerald-600' : ''}><div className="font-bold text-gray-900">{l.name}{mine.level_id === l.id && <span className="ml-2"><Badge tone="emerald">Yours</Badge></span>}</div>{l.portion && <div className="text-gray-800">{l.portion}</div>}{l.teacher && <div className="text-sm text-gray-500">Teacher: {l.teacher}</div>}</Card>)}</div>
                                        <button onClick={() => setChanging(true)} className="mt-3 min-h-11 text-sm font-semibold text-amber-700">Change my {info.level_label.toLowerCase()}</button></>}
                            </>
                        ) : (
                            <div className="space-y-2.5">{info.levels.map((l) => <Card key={l.id}><div className="font-bold text-gray-900">{l.name}</div>{l.portion && <div className="text-gray-800">{l.portion}</div>}{l.teacher && <div className="text-sm text-gray-500">Teacher: {l.teacher}</div>}{l.note && <div className="mt-1 text-sm text-gray-600">{l.note}</div>}</Card>)}</div>
                        )}
                    </Section>
                )}

                <Section title="Leadership">
                    {leaders.length ? <List>{leaders.map((l) => <Row key={l.id} icon="user" tone="amber" title={l.name} meta={l.position} />)}</List> : <Empty icon="user" title="No leaders listed yet" />}
                    {g.coordinator && <p className="mt-3 text-sm text-gray-600">Coordinator: <span className="font-bold text-gray-900">{g.coordinator}</span></p>}
                </Section>

                {(g.meeting || g.email || g.phone || g.founded) && (
                    <Section title="Details">
                        <Card className="space-y-2 text-gray-800">
                            {g.meeting && <div className="flex gap-2"><Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" /><span className="whitespace-pre-line">{g.meeting}</span></div>}
                            {g.email && <div className="flex gap-2"><Icon name="send" className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" /><a href={`mailto:${g.email}`} className="font-semibold text-amber-700">{g.email}</a></div>}
                            {g.phone && <div className="flex gap-2"><Icon name="chat" className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" /><a href={`tel:${g.phone}`} className="font-semibold text-amber-700">{g.phone}</a></div>}
                            {g.founded && <div className="text-sm text-gray-500">Founded {g.founded}</div>}
                            <div className="text-sm text-gray-500">{g.join_label}</div>
                        </Card>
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
