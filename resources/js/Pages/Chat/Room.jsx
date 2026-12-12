import { Head, Link, router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../../Components/ui';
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
                setText(''); stick.current = true;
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
    return (
        <>
            <Head title={room.name} />
            <div className="fixed inset-0 z-30 flex flex-col bg-paper">
                <header className="flex shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-2 pb-2.5 pt-[max(0.6rem,env(safe-area-inset-top))]">
                    <Link href="/chat" aria-label="Back to chats" className="flex h-10 w-10 items-center justify-center text-zinc-600"><Icon name="back" className="h-5 w-5" /></Link>
                    <div className="min-w-0 flex-1">
                        <div className="truncate text-[15.5px] font-semibold text-zinc-900">{room.name}</div>
                        <div className="truncate text-[12px] text-zinc-500">{room.members} {room.members === 1 ? 'member' : 'members'}{only ? ' · leaders post' : ''}</div>
                    </div>
                    {(canModerate || room.group_url || room.custom) && (
                        <div className="relative">
                            <button onClick={() => setMenu((v) => !v)} aria-label="Chat options" className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 active:bg-zinc-100"><Icon name="gear" className="h-5 w-5" /></button>
                            {menu && (
                                <div className="absolute right-0 top-11 z-10 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg">
                                    {room.group_url && <Link href={room.group_url} className="block px-4 py-3 text-[14px] text-zinc-800 hover:bg-zinc-50">Open the group</Link>}
                                    {canModerate && <button onClick={() => { setMenu(false); router.post(`/chat/${room.id}/announcements`, { on: !only }, { preserveScroll: true }); setOnly(!only); }} className="block w-full px-4 py-3 text-left text-[14px] text-zinc-800 hover:bg-zinc-50">{only ? 'Let everyone post' : 'Only leaders can post'}</button>}
                                    {room.custom && <button onClick={() => confirm('Leave this chat?') && router.delete(`/chat/${room.id}/leave`)} className="block w-full px-4 py-3 text-left text-[14px] text-rose-600 hover:bg-zinc-50">Leave chat</button>}
                                </div>
                            )}
                        </div>
                    )}
                </header>

                <div ref={box} onScroll={onScroll} onClick={() => { setMenu(false); setOpen(null); }} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
                    {messages.length === 0 && <p className="mt-16 text-center text-[14px] text-zinc-500">No messages yet. Say salaam.</p>}
                    {messages.map((m) => {
                        const mine = m.user_id === me;
                        const day = dayLabel(m.at); const showDay = day !== prevDay; prevDay = day;
                        const showName = !mine && (showDay || prevUser !== m.user_id); prevUser = m.user_id;
                        const canAct = !m.removed && (mine || canModerate);
                        return (
                            <div key={m.id}>
                                {showDay && <div className="my-3 text-center text-[11.5px] font-medium text-zinc-400">{day}</div>}
                                <div className={`mt-1 flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                                    {showName && <span className="mb-0.5 ml-1 text-[11.5px] font-medium text-brand-700">{m.name}</span>}
                                    <button type="button" onClick={(e) => { e.stopPropagation(); if (canAct) setOpen(open === m.id ? null : m.id); }} className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-left text-[14.5px] leading-snug ${m.removed ? 'bg-zinc-100 italic text-zinc-400' : mine ? 'rounded-br-md bg-brand-700 text-white' : 'rounded-bl-md bg-white text-zinc-900 ring-1 ring-zinc-200'}`}>
                                        <span className="whitespace-pre-wrap break-words">{m.removed ? 'Message removed' : m.body}</span>
                                        <span className={`ml-2 inline-block translate-y-0.5 text-[10.5px] ${mine && !m.removed ? 'text-white/60' : 'text-zinc-400'}`}>{time(m.at)}</span>
                                    </button>
                                    {open === m.id && (
                                        <div className="mt-1 flex gap-2" onClick={(e) => e.stopPropagation()}>
                                            <button onClick={() => confirm('Remove this message?') && act(`/chat/messages/${m.id}`, 'DELETE')} className="rounded-full bg-white px-3 py-1 text-[12.5px] font-medium text-rose-600 ring-1 ring-rose-200">Remove</button>
                                            {canModerate && !mine && <button onClick={() => confirm(`Mute ${m.name} for 24 hours?`) && act(`/chat/${room.id}/mute`, 'POST', { user_id: m.user_id })} className="rounded-full bg-white px-3 py-1 text-[12.5px] font-medium text-zinc-700 ring-1 ring-zinc-300">Mute 24h</button>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={end} />
                </div>

                <div className="shrink-0 border-t border-zinc-200 bg-white px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5">
                    {why ? <p className="py-2 text-center text-[13.5px] text-zinc-500">{why}</p> : (
                        <form onSubmit={send} className="flex items-end gap-2">
                            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={1000} placeholder="Write a message"
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 640) { e.preventDefault(); send(e); } }}
                                className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border-0 bg-zinc-100 px-4 py-3 text-[15px] outline-none ring-0 placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-brand-600" />
                            <button type="submit" disabled={!text.trim() || sending} aria-label="Send" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white active:bg-brand-800 disabled:opacity-40"><Icon name="send" className="h-5 w-5" /></button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}
