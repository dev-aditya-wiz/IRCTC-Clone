import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_STEPS = ['Train & Class', 'Select Quota', 'Passenger Details & Berths', 'Review & Pay'];

export default function Stepper({ currentStep = 3 }: { currentStep?: number }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-y-2 text-sm">
      {DEFAULT_STEPS.map((label, i) => {
        const stepNo = i + 1;
        const isActive = stepNo === currentStep;
        const isDone = stepNo < currentStep;
        return (
          <li key={label} className="flex items-center">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition',
                isActive &&
                  'bg-[#0F1E3D] text-white shadow dark:bg-[#E8C166] dark:text-[#0B1120]',
                isDone && 'text-emerald-700 dark:text-emerald-300',
                !isActive && !isDone && 'text-slate-500 dark:text-slate-400'
              )}
            >
              {isDone ? (
                <CheckCircle2 size={15} className="text-emerald-500" />
              ) : (
                <span
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold',
                    isActive ? 'bg-white/25 dark:bg-[#0B1120]/20' : 'bg-slate-200 dark:bg-slate-700'
                  )}
                >
                  {stepNo}
                </span>
              )}
              {label}
            </span>
            {i < DEFAULT_STEPS.length - 1 && (
              <ArrowRight size={15} className="mx-1.5 text-slate-300 dark:text-slate-600" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
