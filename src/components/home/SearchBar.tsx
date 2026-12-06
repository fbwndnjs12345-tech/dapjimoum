import { Search, X } from 'lucide-react';

type SearchBarProps = { value: string; onChange: (value: string) => void; onSubmit: () => void };

export function SearchBar({ value, onChange, onSubmit }: SearchBarProps) {
  return (
    <form onSubmit={event => { event.preventDefault(); onSubmit(); }} className="search-pill relative flex items-center">
      <Search className="ml-3 mr-2 h-5 w-5 shrink-0 text-[#8B95A1]"/>
      <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder="교재명, 출판사, 과목 검색" aria-label="교재 검색" className="w-full bg-transparent px-1 py-3 text-sm font-medium text-[#191F28] outline-none placeholder:text-[#ADB5BD]"/>
      {value && <button type="button" onClick={() => onChange('')} aria-label="검색어 지우기" className="mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#8B95A1] hover:bg-[#F2F4F6]"><X className="h-4 w-4"/></button>}
      <button type="submit" className="mr-0.5 flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#1E6BFF] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#1558D6] active:scale-95"><span>검색</span></button>
    </form>
  );
}
