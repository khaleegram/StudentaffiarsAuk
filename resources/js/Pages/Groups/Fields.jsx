import { Field, Input, Section, Select, Textarea } from '../../Components/ui';

/** Form fields shared by "start a club" and "edit group". `f` is an Inertia form. */
export default function GroupFields({ f, kind, categories, policies, canRename = true, showLogo = true, categoryLabel }) {
    const set = (k) => (e) => f.setData(k, e.target.value);
    return (
        <>
            <Section title="The basics" className="mt-6 first:mt-0">
                <div className="space-y-4">
                {canRename && <Field label={kind === 'clubs' ? 'Club name' : 'Association name'} error={f.errors.name}><Input value={f.data.name} onChange={set('name')} /></Field>}
                {categories && (canRename || kind === 'clubs') && <Field label={categoryLabel || 'Type'} error={f.errors.category}><Select value={f.data.category} onChange={set('category')}>{Object.entries(categories).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>}
                {kind === 'associations' && <Field label="Short name (optional)" hint="e.g. SUG, NASS" error={f.errors.short_name}><Input value={f.data.short_name} onChange={set('short_name')} /></Field>}
                <Field label="Motto (optional)" error={f.errors.motto}><Input value={f.data.motto} onChange={set('motto')} /></Field>
                {showLogo && <Field label="Logo (optional)" hint="A square picture works best." error={f.errors.logo}><input type="file" accept="image/*" onChange={(e) => f.setData('logo', e.target.files[0])} className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-gray-100 file:px-4 file:py-2.5 file:font-semibold file:text-gray-700" /></Field>}
                </div>
            </Section>
            <Section title="About" className="mt-6 first:mt-0">
                <div className="space-y-4">
                <Field label="What is it about?" hint="Say who it is for, what you do, and why someone should join." error={f.errors.description}><Textarea rows={5} value={f.data.description} onChange={set('description')} /></Field>
                <Field label="When and where do you meet? (optional)" error={f.errors.meeting_info}><Textarea rows={2} value={f.data.meeting_info} onChange={set('meeting_info')} /></Field>
                </div>
            </Section>
            <Section title="Contact" className="mt-6 first:mt-0">
                <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                    <Field label="Contact email (optional)" error={f.errors.contact_email}><Input type="email" inputMode="email" value={f.data.contact_email} onChange={set('contact_email')} /></Field>
                    <Field label="Contact phone (optional)" error={f.errors.contact_phone}><Input type="tel" inputMode="tel" value={f.data.contact_phone} onChange={set('contact_phone')} /></Field>
                </div>
                {kind === 'associations' && <Field label="Year founded (optional)" error={f.errors.founded_year}><Input type="number" inputMode="numeric" value={f.data.founded_year} onChange={set('founded_year')} /></Field>}
                </div>
            </Section>
            <Section title="Joining" className="mt-6 first:mt-0">
                <div className="space-y-4">
                <Field label="How do people join?" error={f.errors.join_policy}><Select value={f.data.join_policy} onChange={set('join_policy')}>{Object.entries(policies).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
                </div>
            </Section>
        </>
    );
}
