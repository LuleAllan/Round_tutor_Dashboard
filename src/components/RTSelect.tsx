'use client';

import { useId } from 'react';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * A labelled shadcn `Select`. With no `value` the trigger shows `placeholder`,
 * which is how a field the API cannot clear (a title, a gender) reads while it
 * has never been set.
 */
export function RTSelect<T extends string>({
  label,
  value,
  onValueChange,
  options,
  placeholder = 'Choose…',
  error,
}: {
  label: string;
  value: T | '';
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  placeholder?: string;
  error?: string | null;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </Label>
      <Select
        value={value || undefined}
        onValueChange={(next) => onValueChange(next as T)}
      >
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          className="h-10! w-full px-3"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}
