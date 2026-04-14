'use client';

import { cn } from '@/lib/utils';

type FilterValue = 'all' | 'high' | 'medium' | 'low';

interface PriorityFilterProps {
  activeFilter: FilterValue;
  onFilterChange: (filter: FilterValue) => void;
}

const filters: { value: FilterValue; label: string; color?: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High', color: 'bg-priority-high' },
  { value: 'medium', label: 'Medium', color: 'bg-priority-medium' },
  { value: 'low', label: 'Low', color: 'bg-priority-low' },
];

export default function PriorityFilter({ activeFilter, onFilterChange }: PriorityFilterProps) {
  return (
    <div className="flex bg-surface-container-low p-1 rounded-full" id="priority-filter">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => onFilterChange(f.value)}
          className={cn(
            "px-4 py-1.5 rounded-full text-xs font-bold font-headline transition-all duration-200 flex items-center gap-2",
            activeFilter === f.value
              ? "bg-white text-primary shadow-editorial"
              : "text-on-surface-variant hover:text-primary"
          )}
        >
          {f.color && <span className={cn("w-2 h-2 rounded-full", f.color)} />}
          {f.label}
        </button>
      ))}
    </div>
  );
}
