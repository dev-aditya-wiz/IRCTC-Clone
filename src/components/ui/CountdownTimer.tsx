'use client';

import { useEffect, useMemo, useState } from 'react';

type Props = {
  initialSeconds?: number;
  /** Hour of day (0-23) to count down to next occurrence, e.g. 11 for Tatkal AC window */
  targetHour?: number;
  label?: string;
  className?: string;
  onExpire?: () => void;
};

function secondsUntilHour(hour: number) {
  const now = new Date();
  const target = new Date(now);
  target.setHours(hour, 0, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
}

function format(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function CountdownTimer({ initialSeconds, targetHour, label, className = '', onExpire }: Props) {
  const start = useMemo(
    () => (targetHour !== undefined ? secondsUntilHour(targetHour) : initialSeconds ?? 462),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [seconds, setSeconds] = useState(start);

  useEffect(() => {
    if (seconds <= 0) {
      onExpire?.();
      return;
    }
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [seconds, onExpire]);

  return (
    <span className={`tabular-nums font-semibold ${className}`}>
      {label ? `${label} ` : ''}
      {format(seconds)}
    </span>
  );
}
