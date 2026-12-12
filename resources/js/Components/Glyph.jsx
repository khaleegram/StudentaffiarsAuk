import {
    ArrowRight, Bell, CalendarDots, CaretRight, ChartBar, ChatCircleText, CheckCircle, ClipboardText, Clock, EnvelopeSimple, FileText, Flag,
    GearSix, House, Info, MagnifyingGlass, MapPin, Megaphone, PlusCircle, Pulse, ShieldCheck, SquaresFour, User, UsersThree, Wallet,
} from '@phosphor-icons/react';

/* Richer icons (regular, duotone or fill) for the home screen and the bottom bar. Same names as ui.jsx Icon. */
const MAP = {
    home: House, grid: SquaresFour, users: UsersThree, chat: ChatCircleText, bell: Bell, megaphone: Megaphone, calendar: CalendarDots,
    file: FileText, plus: PlusCircle, gear: GearSix, shield: ShieldCheck, wallet: Wallet, attendance: ClipboardText, check: CheckCircle, flag: Flag,
    mail: EnvelopeSimple, user: User, pulse: Pulse, arrow: ArrowRight, chevron: CaretRight, clock: Clock, pin: MapPin, info: Info,
    chart: ChartBar, search: MagnifyingGlass,
};

export default function Glyph({ name, weight = 'duotone', className = 'h-6 w-6' }) {
    const C = MAP[name] ?? Info;
    return <C weight={weight} className={className} aria-hidden="true" />;
}
