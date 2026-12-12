import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, PageTitle, Select } from '../../Components/ui';
import GroupFields from './Fields';

export default function ClubCreate({ associations, categories, policies, preset }) {
    const f = useForm({ name: '', category: 'general', description: '', motto: '', meeting_info: '', contact_email: '', contact_phone: '', join_policy: 'approval', association_id: preset && associations.some((a) => a.id === preset) ? String(preset) : '', logo: null });
    return (
        <>
            <Head title="Start a club" />
            <PageTitle title="Start a club" back="/my-groups" subtitle="You will be its first leader." />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/clubs', { forceFormData: true }); }} className="space-y-4">
                {associations.length > 0 && (
                    <Field label="Is it part of an association?" error={f.errors.association_id} hint="Clubs under an association you lead go live straight away.">
                        <Select value={f.data.association_id} onChange={(e) => f.setData('association_id', e.target.value)}><option value="">No, it stands on its own</option>{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
                    </Field>
                )}
                {!f.data.association_id && <Card className="bg-amber-100 !ring-0 text-sm text-amber-900">Independent clubs are checked by Student Affairs before students can see them.</Card>}
                <GroupFields f={f} kind="clubs" categories={categories} policies={policies} categoryLabel="What kind of club?" />
                <Button disabled={f.processing} className="w-full">{f.data.association_id ? 'Create club' : 'Send for approval'}</Button>
            </form>
        </>
    );
}
