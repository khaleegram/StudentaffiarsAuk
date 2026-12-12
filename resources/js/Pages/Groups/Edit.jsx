import { Head, useForm } from '@inertiajs/react';
import { Button, PageTitle } from '../../Components/ui';
import GroupFields from './Fields';

export default function Edit({ kind, canRename, group, categories, policies }) {
    const f = useForm({ ...group, logo: null });
    return (
        <>
            <Head title="Edit group" />
            <PageTitle title="Edit details" back={`/groups/${kind}/${group.id}`} subtitle={group.name} />
            <form onSubmit={(e) => { e.preventDefault(); f.post(`/groups/${kind}/${group.id}/update`, { forceFormData: true }); }} className="space-y-4">
                <GroupFields f={f} kind={kind} categories={categories} policies={policies} canRename={canRename} categoryLabel={kind === 'clubs' ? 'What kind of club?' : 'Type of association'} />
                <Button disabled={f.processing} className="w-full">Save</Button>
            </form>
        </>
    );
}
