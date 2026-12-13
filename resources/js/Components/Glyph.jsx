import {
    PencilSimple, ArrowUp, ArrowDown, Trash, Plus,
    Target, ArrowsLeftRight, Moon, Microphone, Handshake, Heart, Star,
    Tray, Question, Warning, Lightbulb, Paperclip, Phone, PaperPlaneTilt,
    X,
    Bank, BookOpen, Briefcase, Buildings, ChatsCircle, Code, GraduationCap, HandHeart, MapTrifold, Palette, QrCode, SoccerBall, Sparkle,
    ArrowRight, Bell, CalendarDots, CaretRight, ChartBar, ChatCircleText, CheckCircle, ClipboardText, Clock, EnvelopeSimple, FileText, Flag,
    DownloadSimple, GearSix, House, SpeakerHigh, Info, MagnifyingGlass, MapPin, Megaphone, PlusCircle, Pulse, ShieldCheck, SquaresFour, User, UsersThree, Wallet,
} from '@phosphor-icons/react';

/* Richer icons (regular, duotone or fill) for the home screen and the bottom bar. Same names as ui.jsx Icon. */
const MAP = {
    home: House, grid: SquaresFour, users: UsersThree, chat: ChatCircleText, bell: Bell, megaphone: Megaphone, calendar: CalendarDots,
    file: FileText, plus: PlusCircle, gear: GearSix, shield: ShieldCheck, wallet: Wallet, attendance: ClipboardText, check: CheckCircle, flag: Flag,
    mail: EnvelopeSimple, user: User, pulse: Pulse, arrow: ArrowRight, chevron: CaretRight, clock: Clock, pin: MapPin, info: Info,
    ask: Question, warn: Warning, idea: Lightbulb, attach: Paperclip, phone: Phone, send: PaperPlaneTilt,
    book: BookOpen, listen: SpeakerHigh, download: DownloadSimple, qr: QrCode, inbox: Tray, chart: ChartBar, search: MagnifyingGlass, close: X,
    edit: PencilSimple, up: ArrowUp, down: ArrowDown, trash: Trash, add: Plus,
    target: Target, swap: ArrowsLeftRight, moon: Moon, mic: Microphone, handshake: Handshake, heart: Heart, star: Star,
    // Association types and club interests
    'a-union': Bank, 'a-faculty': GraduationCap, 'a-department': Buildings, 'a-cultural': MapTrifold, 'a-professional': Briefcase, 'a-general': UsersThree,
    'c-academic': BookOpen, 'c-sports': SoccerBall, 'c-arts': Palette, 'c-tech': Code, 'c-community': HandHeart, 'c-social': ChatsCircle, 'c-general': Sparkle,
};

export default function Glyph({ name, weight = 'duotone', className = 'h-6 w-6' }) {
    const C = MAP[name] ?? Info;
    return <C weight={weight} className={className} aria-hidden="true" />;
}
