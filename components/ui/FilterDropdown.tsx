'use client';

import { Check, ChevronDown } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface FilterDropdownProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
  // Words shown before the value, such as "Sort:".
  label?: string;
}

export function FilterDropdown({
  value,
  onValueChange,
  options,
  placeholder = 'Select...',
  className,
  label,
}: FilterDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'flex items-center justify-between gap-3 whitespace-nowrap border border-input px-3 text-sm transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:ring-offset-2 data-[state=open]:ring-2 data-[state=open]:ring-[var(--brand)] [&[data-state=open]>svg]:rotate-180',
          className
        )}
      >
        <span className="truncate">
          {label && <span className="text-muted-foreground">{label} </span>}
          {value === 'All' ? placeholder : value}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50 transition-transform" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        // A list taller than the room beside its button scrolls inside it.
        className="max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
        align="start"
      >
        {options.map(option => (
          <DropdownMenuItem
            key={option}
            className={cn(
              'flex min-h-11 cursor-pointer justify-between gap-3 min-[601px]:min-h-0',
              value === option && 'bg-accent'
            )}
            onSelect={() => onValueChange(option)}
          >
            {option}
            {value === option && (
              <Check className="h-4 w-4 text-[var(--brand)]" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
