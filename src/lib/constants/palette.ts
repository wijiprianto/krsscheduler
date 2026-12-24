import { DayOfWeek } from '@/types/schedule';

export const COURSE_PALETTE = [
  {
    name: 'Cyan',
    bg: 'bg-cyan-50',
    border: 'border-cyan-200',
    text: 'text-cyan-900',
    dot: 'bg-cyan-500',
  },
  {
    name: 'Violet',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    text: 'text-violet-900',
    dot: 'bg-violet-500',
  },
  {
    name: 'Sky',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    text: 'text-sky-900',
    dot: 'bg-sky-500',
  },
  {
    name: 'Emerald',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-900',
    dot: 'bg-emerald-500',
  },
  {
    name: 'Amber',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-900',
    dot: 'bg-amber-500',
  },
  {
    name: 'Rose',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-900',
    dot: 'bg-rose-500',
  },
  {
    name: 'Indigo',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-900',
    dot: 'bg-indigo-500',
  },
];

export const DAY_NAMES: Record<DayOfWeek, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
};

export function formatMinutes(totalMin: number): string {
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}