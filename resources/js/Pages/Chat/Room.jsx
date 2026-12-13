import { Head, Link, router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../../Components/ui';

const initials = (n = '') => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const TONES = [
    { bubble: 'bg-sky-100 text-sky-900', name: 'text-sky-700', avatar: 'bg-sky-200 text-sky-900' },
    { bubble: 'bg-gold-100 text-gold-900', name: 'text-gold-700', avatar: 'bg-gold-200 text-gold-900' },
    { bubble: 'bg-rose-100 text-rose-900', name: 'text-rose-700', avatar: 'bg-rose-200 text-rose-900' },
    { bubble: 'bg-teal-100 text-teal-900', name: 'text-teal-700', avatar: 'bg-teal-200 text-teal-900' },
    { bubble: 'bg-orange-100 text-orange-900', name: 'text-orange-700', avatar: 'bg-orange-200 text-orange-900' },
    { bubble: 'bg-blue-100 text-blue-900', name: 'text-blue-700', avatar: 'bg-blue-200 text-blue-900' },
];
const tone = (id) => TONES[Math.abs(Number(id) || 0) % TONES.length];
import { post } from '../../lib/pwa';

const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
function dayLabel(iso) {
    const d = new Date(iso); const t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return 'Today';
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function Room({ room, me, messages: first, canModerate, cannotPost: why0 }) {
    const [messages, setMessages] = useState(first);
    const [why, setWhy] = useState(why0);
    const [only, setOnly] = useState(room.announcements_only);
    const [text, setText] = useState('');
    const [open, setOpen] = useState(null);       // message whose actions are showing
    const [menu, setMenu] = useState(false);
    const [sending, setSending] = useState(false);
    const ta = useRef(null);
    const grow = () => { const el = ta.current; if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 140) + 'px'; } };
    useEffect(grow, [text]);
    const end = useRef(null); const box = useRef(null); const lastId = useRef(first.at(-1)?.id ?? 0); const stick = useRef(true);

    const scrollDown = (smooth = false) => end.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' });
    useEffect(() => { scrollDown(); }, []);                                    // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { if (stick.current) scrollDown(true); }, [messages.length]);
    const onScroll = () => { const el = box.current; if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120; };

    // Open chat refreshes every few seconds, only while the page is visible and online.
    const poll = useCallback(async () => {
        if (document.hidden || !navigator.onLine) return;
        try {
            const res = await fetch(`/chat/${room.id}/messages?after=${lastId.current}`, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
            if (!res.ok) return;
            const data = await res.json();
            setWhy(data.cannotPost); setOnly(data.announcements_only);
            setMessages((cur) => {
                const known = new Set(cur.map((m) => m.id));
                const add = data.messages.filter((m) => !known.has(m.id));
                const removed = new Set(data.removed);
                const next = [...cur, ...add].map((m) => (removed.has(m.id) ? { ...m, removed: true, body: null } : m));
                if (next.length) lastId.current = Math.max(lastId.current, next.at(-1).id);
                return add.length || data.removed.length ? next : cur;
            });
        } catch { /* try again next time */ }
    }, [room.id]);
    useEffect(() => { const t = setInterval(poll, 3500); const v = () => !document.hidden && poll(); document.addEventListener('visibilitychange', v); return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); }; }, [poll]);

    async function send(e) {
        e.preventDefault();
        const body = text.trim();
        if (!body || sending || why) return;
        setSending(true);
        try {
            const res = await post(`/chat/${room.id}/messages`, { body });
            if (res.ok) {
                const { message } = await res.json();
                setText(''); stick.current = true; if (ta.current) ta.current.style.height = 'auto';
                setMessages((cur) => (cur.some((m) => m.id === message.id) ? cur : [...cur, message]));
                lastId.current = Math.max(lastId.current, message.id);
            } else if (res.status === 403) setWhy((await res.json()).error);
        } finally { setSending(false); }
    }

    const act = async (url, method = 'POST', body = {}) => {
        const xsrf = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');
        await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf }, body: method === 'DELETE' ? undefined : JSON.stringify(body) });
        setOpen(null); poll();
    };

    let prevDay = null; let prevUser = null;
    const hasText = text.trim().length > 0;
    return (
        <>
            <Head title={room.name} />
            <div className="fixed inset-0 z-30 flex flex-col bg-paper">
                <header className="flex shrink-0 items-center gap-1 border-b border-zinc-200 bg-brand-900 px-2 pb-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] text-white">
                    <Link href="/chat" aria-label="Back to chats" className="flex h-10 w-10 items-center justify-center rounded-full text-white active:bg-white/10"><Icon name="back" className="h-5 w-5" /></Link>
                    <div className="min-w-0 flex-1 px-1">
                        <div className="truncate text-[16px] font-semibold text-white">{room.name}</div>
                        <div className="truncate text-[12px] text-white/70">{room.members} {room.members === 1 ? 'member' : 'members'}{only ? ' · only leaders post' : ''}</div>
                    </div>
                    {(canModerate || room.group_url || room.custom) && (
                        <div className="relative">
                            <button onClick={() => setMenu((v) => !v)} aria-label="Chat options" className="flex h-10 w-10 items-center justify-center rounded-full text-white active:bg-white/10"><Icon name="gear" className="h-5 w-5" /></button>
                            {menu && (
                                <div className="absolute right-0 top-11 z-10 w-56 overflow-hidden rounded-2xl bg-white py-1.5 shadow-[0_8px_30px_rgba(0,0,0,.14)] ring-1 ring-zinc-100">
                                    {room.group_url && <Link href={room.group_url} className="block px-4 py-3 text-[14px] text-zinc-800 active:bg-zinc-50">Open the group</Link>}
                                    {canModerate && <button onClick={() => { setMenu(false); router.post(`/chat/${room.id}/announcements`, { on: !only }, { preserveScroll: true }); setOnly(!only); }} className="block w-full px-4 py-3 text-left text-[14px] text-zinc-800 active:bg-zinc-50">{only ? 'Let everyone post' : 'Only leaders can post'}</button>}
                                    {room.custom && <button onClick={() => confirm('Leave this chat?') && router.delete(`/chat/${room.id}/leave`)} className="block w-full px-4 py-3 text-left text-[14px] text-rose-600 active:bg-zinc-50">Leave chat</button>}
                                </div>
                            )}
                        </div>
                    )}
                </header>

                <div ref={box} onScroll={onScroll} onClick={() => { setMenu(false); setOpen(null); }} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-2">
                    {messages.length === 0 && (
                        <div className="mt-20 text-center">
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon name="chat" className="h-7 w-7" /></span>
                            <p className="mt-4 text-[22px] font-medium text-zinc-800">Assalamu alaikum</p>
                            <p className="mt-1 text-[14px] text-zinc-500">Be the first to say something in {room.name}.</p>
                        </div>
                    )}
                    {messages.map((m) => {
                        const mine = m.user_id === me;
                        const day = dayLabel(m.at); const showDay = day !== prevDay; prevDay = day;
                        const first = showDay || prevUser !== m.user_id; prevUser = m.user_id;
                        const canAct = !m.removed && (mine || canModerate);
                        const tap = (e) => { e.stopPropagation(); if (canAct) setOpen(open === m.id ? null : m.id); };
                        return (
                            <div key={m.id}>
                                {showDay && <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-zinc-300/70" /><span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-zinc-500 ring-1 ring-zinc-200">{day}</span><span className="h-px flex-1 bg-zinc-300/70" /></div>}
                                {mine ? (
                                    <div className={`flex flex-col items-end ${first ? 'mt-4' : 'mt-1'}`}>
                                        <button type="button" onClick={tap} className={`max-w-[84%] rounded-[22px] rounded-br-lg px-4 py-2.5 text-left text-[15.5px] leading-[1.5] ${m.removed ? 'bg-zinc-200/70 italic text-zinc-400' : 'bg-brand-700 text-white shadow-sm'}`}>
                                            <span className="whitespace-pre-wrap break-words">{m.removed ? 'Message removed' : m.body}</span>
                                        </button>
                                        {(first || open === m.id) && <span className="mr-2 mt-1 text-[11px] text-zinc-400">{time(m.at)}</span>}
                                    </div>
                                ) : (
                                    <div className={`flex items-start gap-2.5 ${first ? 'mt-5' : 'mt-1'}`}>
                                        {first ? <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold ${tone(m.user_id).avatar}`}>{initials(m.name)}</span> : <span className="w-8 shrink-0" />}
                                        <div className="min-w-0 max-w-[88%]">
                                            {first && <div className="mb-0.5 flex items-baseline gap-2"><span className={`text-[13px] font-semibold ${tone(m.user_id).name}`}>{m.name}</span><span className="text-[11px] text-zinc-400">{time(m.at)}</span></div>}
                                            <button type="button" onClick={tap} className={`block rounded-[20px] rounded-tl-md px-4 py-2.5 text-left text-[15.5px] leading-[1.55] ${m.removed ? 'bg-zinc-200/70 italic text-zinc-400' : tone(m.user_id).bubble}`}>
                                                <span className="whitespace-pre-wrap break-words">{m.removed ? 'Message removed' : m.body}</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {open === m.id && (
                                    <div className={`mt-1.5 flex gap-1.5 ${mine ? 'justify-end' : 'ml-[2.625rem]'}`} onClick={(e) => e.stopPropagation()}>
                                        <button onClick={() => confirm('Remove this message?') && act(`/chat/messages/${m.id}`, 'DELETE')} className="rounded-full bg-rose-50 px-3.5 py-1.5 text-[12.5px] font-medium text-rose-700 active:bg-rose-100">Remove</button>
                                        {canModerate && !mine && <button onClick={() => confirm(`Mute ${m.name} for 24 hours?`) && act(`/chat/${room.id}/mute`, 'POST', { user_id: m.user_id })} className="rounded-full bg-zinc-100 px-3.5 py-1.5 text-[12.5px] font-medium text-zinc-700 active:bg-zinc-200">Mute 24h</button>}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    <div ref={end} />
                </div>

                <div className="shrink-0 border-t border-zinc-200 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5">
                    {why ? <p className="rounded-full bg-zinc-100 px-4 py-3 text-center text-[13.5px] text-zinc-500">{why}</p> : (
                        <form onSubmit={send} className="flex items-end gap-1.5 rounded-[28px] bg-brand-50 py-1.5 pl-5 pr-1.5 ring-1 ring-brand-100 transition-shadow focus-within:bg-white focus-within:shadow-[0_2px_16px_rgba(0,0,0,.12)] focus-within:ring-brand-300">
                            <textarea ref={ta} value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={1000} placeholder={`Message ${room.name}`}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 640) { e.preventDefault(); send(e); } }}
                                className="max-h-36 min-h-10 flex-1 resize-none border-0 bg-transparent px-0 py-2.5 text-[16px] leading-6 text-zinc-900 outline-none ring-0 placeholder:text-brand-700/50 focus:ring-0" />
                            <button type="submit" disabled={!hasText || sending} aria-label="Send" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all ${hasText ? 'bg-brand-700 text-white active:scale-95 active:bg-brand-800' : 'scale-90 bg-transparent text-brand-300'}`}><Icon name="send" className="h-5 w-5" /></button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}
