// Íconos de línea (Lucide, ISC) como texto SVG, para usarlos dentro de las plantillas.
import {
  Sun, CalendarDays, Dumbbell, UserRound, Footprints, Waves, Leaf, Moon, ClipboardList, CalendarRange,
  ChevronLeft, ChevronRight, X, Play, Info, Watch, TrendingUp, Check, Sparkles, HeartPulse, Flame, type IconNode,
} from 'lucide';

const ICONS = {
  sun: Sun, calendar: CalendarDays, dumbbell: Dumbbell, user: UserRound, run: Footprints, row: Waves, leaf: Leaf, moon: Moon,
  board: ClipboardList, week: CalendarRange, left: ChevronLeft, right: ChevronRight, x: X, play: Play, info: Info,
  watch: Watch, trend: TrendingUp, check: Check, sparkles: Sparkles, heart: HeartPulse, flame: Flame,
} satisfies Record<string, IconNode>;
export type IconName = keyof typeof ICONS;

const attrs = (o: Record<string, string | number | undefined>) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
export function icon(name: IconName, size = 22, cls = 'ic') {
  const body = ICONS[name].map(([tag, a]) => `<${tag} ${attrs(a as Record<string, string>)}/>`).join('');
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
