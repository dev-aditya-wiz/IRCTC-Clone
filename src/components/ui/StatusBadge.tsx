import { cn } from '@/lib/utils';

type Props = {
  status: string;
  count?: number;
  prefix?: string;
  className?: string;
  size?: 'sm' | 'md';
};

const VARIANTS: Record<string, string> = {
  AVL: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  AVAILABLE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  CONFIRMED: 'bg-emerald-500 text-white dark:bg-emerald-500/90',
  'ON TIME': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  RAC: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  PARTIAL: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  WL: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'SOLD OUT': 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'CHART PREPARED': 'bg-emerald-500 text-white',
  VACANT: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  OCCUPIED: 'bg-slate-200 text-slate-500 dark:bg-slate-700/60 dark:text-slate-300',
};

export default function StatusBadge({ status, count, prefix, className, size = 'sm' }: Props) {
  const key = status.toUpperCase();
  const color = VARIANTS[key] ?? 'bg-slate-100 text-slate-700 dark:bg-[#131C31] dark:text-slate-200';
  const label = count !== undefined ? `${prefix ?? key} ${String(count).padStart(2, '0')}` : status;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-bold tracking-wide whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
        color,
        className
      )}
    >
      {label}
    </span>
  );
}
