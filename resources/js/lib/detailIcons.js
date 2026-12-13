// How a detail's chosen picture looks: each icon key (see GroupDetail::ICONS) has its own colour.
export const ICON_TONE = {
    book: 'bg-brand-100 text-brand-800', clock: 'bg-gold-100 text-gold-800', users: 'bg-sky-100 text-sky-800', heart: 'bg-rose-100 text-rose-700',
    idea: 'bg-gold-100 text-gold-800', shield: 'bg-brand-100 text-brand-800', pin: 'bg-sky-100 text-sky-800', target: 'bg-rose-100 text-rose-700',
    swap: 'bg-brand-100 text-brand-800', phone: 'bg-sky-100 text-sky-800', star: 'bg-gold-100 text-gold-800', moon: 'bg-brand-100 text-brand-800',
    mic: 'bg-rose-100 text-rose-700', handshake: 'bg-sky-100 text-sky-800',
};
export const toneOf = (icon) => ICON_TONE[icon] ?? 'bg-brand-100 text-brand-800';
