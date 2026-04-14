'use client';

import { Search } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  return (
    <div className="relative group">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
      <input
        id="search-bar-input"
        onChange={(e) => onSearch(e.target.value)}
        className="bg-surface-container-low border-none rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all w-full md:w-64 font-sans placeholder:text-on-surface-variant/50"
        placeholder="Tìm kiếm task..."
        type="text"
      />
    </div>
  );
}
