import { Head, useForm } from '@inertiajs/react';
import { Button, Field, PageTitle, Section, Select } from '../../Components/ui';
import GroupFields from './Fields';

export default function ClubCreate({ associations, categories, policies, preset, canBeIndependent }) {
    const f = useForm({ name: '', category: 'general', description: '', motto: '', meeting_info: '', contact_email: '', contact_phone: '', join_policy: 'open', association_id: preset && associations.some((a) => a.id === preset) ? String(preset) : (canBeIndependent ? '' : String(associations[0]?.id ?? '')), logo: null });
    return (
        <>
            <Head title="Start a club" />
            <PageTitle title="Start a club" back="/my-groups" subtitle={canBeIndependent ? 'Add its leaders next.' : 'You will be its first leader.'} />
            <form onSubmit={(e) => { e.preventDefault(); f.post('/clubs', { forceFormData: true }); }} className="space-y-2">
                {associations.length > 0 && (
                    <Section title="Where does it belong?" className="mt-0">
                    <Field label="Is it part of an association?" error={f.errors.association_id} hint="Clubs under an association you lead go live straight away.">
                        <Select value={f.data.association_id} onChange={(e) => f.setData('association_id', e.target.value)}>{canBeIndependent && <option value="">No, it stands on its own</option>}{associations.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
                    </Field>
                    </Section>
                )}
                <GroupFields f={f} kind="clubs" categories={categories} policies={policies} categoryLabel="What kind of club?" />
                <Button disabled={f.processing} className="w-full">Create club</Button>
            </form>
        </>
    );
}
