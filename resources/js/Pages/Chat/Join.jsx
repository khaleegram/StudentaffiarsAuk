import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Icon } from '../../Components/ui';

export default function Join({ room, token }) {
    const [busy, setBusy] = useState(false);
    return (
        <>
            <Head title="Join chat" />
            <div className="mx-auto mt-10 max-w-sm text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Icon name="chat" className="h-7 w-7" /></span>
                <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-zinc-900">{room.name}</h1>
                <p className="mt-1.5 text-[14px] text-zinc-600">{room.members} {room.members === 1 ? 'person has' : 'people have'} joined. You were invited by Student Affairs.</p>
                <button disabled={busy} onClick={() => { setBusy(true); router.post(`/chat/join/${token}`, {}, { onFinish: () => setBusy(false) }); }} className="mt-6 h-12 w-full rounded-xl bg-brand-700 text-[15px] font-medium text-white active:bg-brand-800 disabled:opacity-60">Join this chat</button>
            </div>
        </>
    );
}
