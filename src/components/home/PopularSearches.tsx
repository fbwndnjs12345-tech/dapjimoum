type PopularSearchesProps = { tags: string[]; onSelect: (tag: string) => void };

export function PopularSearches({ tags, onSelect }: PopularSearchesProps) {
  if (!tags.length) return null;
  return <div className="chip-rail mt-3 text-xs">
    <span className="shrink-0 self-center pr-1 font-semibold text-[#8B95A1]">최근 등록</span>
    {tags.map(tag => <button key={tag} type="button" onClick={() => onSelect(tag)} title={tag} className="max-w-48 shrink-0 truncate rounded-full bg-[#F2F4F6] px-3.5 py-2 font-semibold text-[#4E5968] transition-colors hover:bg-[#EBF3FE] hover:text-[#1E6BFF]">{tag}</button>)}
  </div>;
}
