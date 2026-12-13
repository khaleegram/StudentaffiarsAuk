import { Field, Input, Select } from './ui';
import { RadioList } from './pickers';

/**
 * "Where do you start?": which way you go through the Quran, then the surah and verse you begin from.
 * data = { quran_surah, quran_ayah, quran_direction }; set(key, value) changes one; errors from the form.
 */
export default function QuranStart({ surahs, data, set, errors = {} }) {
    const dir = data.quran_direction || 'forward';
    const chosen = surahs.find((s) => String(s[0]) === String(data.quran_surah));

    const pickDirection = (d) => {
        set('quran_direction', d);
        // A fresh start follows the way you go; a place already chosen is left alone.
        if (! data.quran_surah) {
            set('quran_surah', d === 'forward' ? '1' : '114');
            set('quran_ayah', '1');
        }
    };

    return (
        <div className="space-y-3">
            <RadioList
                value={dir}
                onChange={pickDirection}
                items={[
                    ['forward', 'Forwards', 'From Al-Faatiha towards An-Naas', 'arrow'],
                    ['backward', 'Backwards', 'From An-Naas upwards', 'arrow'],
                ]}
            />
            <div className="panel space-y-3 p-3.5">
                <Field label="Surah" error={errors.quran_surah}>
                    <Select
                        value={data.quran_surah ?? ''}
                        onChange={(e) => { set('quran_surah', e.target.value); set('quran_ayah', '1'); }}
                    >
                        <option value="">Choose a surah</option>
                        {surahs.map(([n, , name]) => <option key={n} value={n}>{n}. {name}</option>)}
                    </Select>
                </Field>
                <Field label="Verse you start from" error={errors.quran_ayah} hint={chosen ? `${chosen[2]} has ${chosen[1]} verses.` : undefined}>
                    <Input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max={chosen ? chosen[1] : undefined}
                        value={data.quran_ayah ?? ''}
                        onChange={(e) => set('quran_ayah', e.target.value)}
                    />
                </Field>
            </div>
        </div>
    );
}
