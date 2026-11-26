import {
  Droplet, Sparkles, ShieldCheck, Salad, CircleDot, Activity, Baby, HeartPulse, Sun, Brain, Scale, Users, BookOpen,
  Flower2, Dumbbell, Square, Wind, Waves, Hand, Moon, Heart, NotebookPen, CalendarCheck, BookHeart, Armchair, type LucideIcon,
} from 'lucide-react';

/** Icons referenced by name from seeded content (modules & exercises). Kept explicit to avoid bundling all icons. */
const MAP: Record<string, LucideIcon> = {
  Droplet, Sparkles, ShieldCheck, Salad, CircleDot, Activity, Baby, HeartPulse, Sun, Brain, Scale, Users, BookOpen,
  Flower2, Dumbbell, Square, Wind, Waves, Hand, Moon, Heart, NotebookPen, CalendarCheck, BookHeart, Armchair,
};

export function DynIcon({ name, className }: { name: string; className?: string }) {
  const I = MAP[name] ?? BookOpen;
  return <I className={className} />;
}
