'use client';

import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
};

export function RTSearchInput({ value, onChange, placeholder, label }: Props) {
  return (
    <div className="relative w-full max-w-xs">
      <Search
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 bg-card pl-9"
      />
    </div>
  );
}
