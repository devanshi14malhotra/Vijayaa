import { forwardRef, useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { create } from 'zustand';
import clsx from 'clsx';
import { Loader2, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export { clsx as cx };

// ─────────── Button ───────────
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'saffron' | 'rose';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-teal-700 text-white hover:bg-teal-800 shadow-sm',
  secondary: 'bg-white text-ink border border-line hover:border-teal-200 hover:bg-teal-50',
  ghost: 'text-teal-700 hover:bg-teal-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  saffron: 'bg-saffron-400 text-ink hover:bg-saffron-500 shadow-sm',
  rose: 'bg-rose-500 text-white hover:bg-rose-600 shadow-sm',
};
const SIZES = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-[0.95rem]', lg: 'h-13 px-7 text-base' };

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: keyof typeof SIZES;
  loading?: boolean;
  icon?: ReactNode;
}
export const Button = forwardRef<HTMLButtonElement, BtnProps>(({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }, ref) => (
  <button
    ref={ref}
    disabled={disabled || loading}
    className={clsx('inline-flex items-center justify-center gap-2 rounded-full font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55', VARIANTS[variant], SIZES[size], className)}
    {...rest}
  >
    {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
    {children}
  </button>
));
Button.displayName = 'Button';

export function LinkButton({ to, variant = 'primary', size = 'md', className, children, icon }: { to: string; variant?: Variant; size?: keyof typeof SIZES; className?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <Link to={to} className={clsx('inline-flex items-center justify-center gap-2 rounded-full font-bold transition active:scale-[0.98]', VARIANTS[variant], SIZES[size], className)}>
      {icon}
      {children}
    </Link>
  );
}

// ─────────── Card & layout bits ───────────
export function Card({ className, children, as: As = 'div' }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'article' }) {
  return <As className={clsx('card', className)}>{children}</As>;
}

export function PageHeader({ title, subtitle, action, eyebrow }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="animate-fade-up">
        {eyebrow && <div className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-600">{eyebrow}</div>}
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'teal' | 'saffron' | 'rose' | 'red' | 'violet' | 'green'; className?: string }) {
  const tones = {
    neutral: 'bg-sand text-muted',
    teal: 'bg-teal-50 text-teal-700',
    saffron: 'bg-saffron-50 text-saffron-600',
    rose: 'bg-rose-50 text-rose-600',
    red: 'bg-red-50 text-red-700',
    violet: 'bg-violet-50 text-violet-700',
    green: 'bg-green-50 text-green-700',
  };
  return <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', tones[tone], className)}>{children}</span>;
}

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={clsx('flex items-center justify-center gap-2 py-10 text-muted', className)} role="status">
      <Loader2 className="size-5 animate-spin text-teal-600" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white/60 px-6 py-12 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-full bg-teal-50 text-teal-700">{icon}</div>}
      <div className="font-display text-xl font-bold">{title}</div>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null;
  const msg = error instanceof Error ? error.message : String(error);
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <span>{msg}</span>
    </div>
  );
}

export function Avatar({ name, color, size = 40 }: { name: string; color?: string; size?: number }) {
  const initials = name
    .replace(/^Dr\.?\s*/i, '')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: color ?? '#0F5E5A', fontSize: size * 0.38 }} aria-hidden>
      {initials || '🌸'}
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone = 'teal' }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: 'teal' | 'rose' | 'saffron' | 'violet' }) {
  const tones = { teal: 'bg-teal-50 text-teal-700', rose: 'bg-rose-50 text-rose-600', saffron: 'bg-saffron-50 text-saffron-600', violet: 'bg-violet-50 text-violet-700' };
  return (
    <div className="card flex items-center gap-3 p-4">
      {icon && <div className={clsx('grid size-11 shrink-0 place-items-center rounded-xl', tones[tone])}>{icon}</div>}
      <div className="min-w-0">
        <div className="text-xs font-semibold text-muted">{label}</div>
        <div className="text-xl font-extrabold leading-tight">{value}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
    </div>
  );
}

// ─────────── Form bits ───────────
export function Field({ label, hint, children, error }: { label?: string; hint?: string; children: ReactNode; error?: string }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-red-700">{error}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 rounded-xl px-1 py-2 text-left">
      <span>
        <span className="block font-semibold">{label}</span>
        {desc && <span className="block text-sm text-muted">{desc}</span>}
      </span>
      <span className={clsx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-teal-600' : 'bg-line')}>
        <span className={clsx('absolute top-1 size-5 rounded-full bg-white shadow transition', checked ? 'left-6' : 'left-1')} />
      </span>
    </button>
  );
}

/** 0–5 intensity picker used for symptoms. */
export function ScalePicker({ value, onChange, max = 5, colors = 'rose' }: { value: number; onChange: (v: number) => void; max?: number; colors?: 'rose' | 'teal' }) {
  return (
    <div className="flex gap-1" role="radiogroup">
      {Array.from({ length: max + 1 }, (_, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={String(i)}
          onClick={() => onChange(i)}
          className={clsx(
            'h-8 min-w-8 rounded-lg text-sm font-bold transition',
            value === i ? (colors === 'rose' ? 'bg-rose-500 text-white' : 'bg-teal-700 text-white') : i <= value && i > 0 ? (colors === 'rose' ? 'bg-rose-100 text-rose-600' : 'bg-teal-100 text-teal-700') : 'bg-sand text-muted hover:bg-line',
          )}
        >
          {i}
        </button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange, className }: { options: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={clsx('inline-flex flex-wrap gap-1 rounded-full bg-sand p-1', className)} role="tablist">
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} type="button" onClick={() => onChange(o.id)} className={clsx('rounded-full px-3.5 py-1.5 text-sm font-bold transition', value === o.id ? 'bg-white text-teal-800 shadow-sm' : 'text-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ─────────── Modal ───────────
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className={clsx('animate-fade-up max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-lift sm:rounded-3xl sm:p-6', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-sand" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─────────── Toasts ───────────
interface Toast {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}
const useToasts = create<{ items: Toast[]; push: (t: Omit<Toast, 'id'>) => void; remove: (id: number) => void }>((set) => ({
  items: [],
  push: (t) => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items, { ...t, id }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((x) => x.id !== id) })), 4200);
  },
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));

export const toast = {
  success: (text: string) => useToasts.getState().push({ text, tone: 'success' }),
  error: (text: string) => useToasts.getState().push({ text, tone: 'error' }),
  info: (text: string) => useToasts.getState().push({ text, tone: 'info' }),
};

export function Toaster() {
  const { items, remove } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[1100] flex flex-col items-center gap-2 px-4 sm:bottom-6" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={clsx('animate-fade-up pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-lift', t.tone === 'success' ? 'bg-teal-700' : t.tone === 'error' ? 'bg-red-600' : 'bg-ink')}>
          {t.tone === 'success' ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : t.tone === 'error' ? <AlertTriangle className="mt-0.5 size-4 shrink-0" /> : <Info className="mt-0.5 size-4 shrink-0" />}
          <span className="flex-1">{t.text}</span>
          <button onClick={() => remove(t.id)} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function SampleTag({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span title="Sample listing for demonstration — please verify details locally" className="rounded-full border border-dashed border-saffron-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-saffron-600">
      Sample
    </span>
  );
}
