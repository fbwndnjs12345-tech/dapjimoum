import { ChevronRight } from 'lucide-react';
import type { Book } from '../../types/book';

type SubjectNavigationProps = { books: Book[]; status: 'loading' | 'error' | 'success'; onSelect: (publisher: string) => void; onViewAll: () => void };

export function SubjectNavigation({ books, status, onSelect, onViewAll }: SubjectNavigationProps) {
  const counts = new Map<string, number>();
  books.forEach(book => {
    const name = book.publisher?.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  const publishers = [...counts.keys()]
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b, 'ko'))
    .slice(0, 8);

  return (
    <section className="mx-auto w-full max-w-[1180px] space-y-4 px-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold tracking-[-.03em] text-[#191F28]">출판사로 교재 둘러보기</h2>
          <p className="mt-0.5 text-xs text-[#8B95A1]">자주 찾는 출판사부터 빠르게 탐색하세요</p>
        </div>
        <button onClick={onViewAll} className="flex items-center gap-0.5 text-xs font-bold text-[#1E6BFF]">전체 보기 <ChevronRight className="h-4 w-4" /></button>
      </div>
      {status === 'loading' ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="h-[52px] animate-pulse rounded-xl bg-[#F2F4F6]" />)}
        </div>
      ) : status === 'error' ? (
        <p role="alert" className="text-xs text-[#8B95A1]">출판사 데이터를 확인할 수 없습니다.</p>
      ) : publishers.length === 0 ? (
        <p className="text-xs text-[#8B95A1]">등록된 교재가 없습니다.</p>
      ) : (
        <div className="publisher-grid grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {publishers.map(name => (
            <button key={name} onClick={() => onSelect(name)} className="flex h-[52px] min-w-0 items-center justify-between gap-2 rounded-xl border border-[#E8EBEF] bg-white px-3.5 text-left transition-colors hover:border-[#C9DDF2] hover:bg-[#F8FBFF]">
              <span className="min-w-0 truncate text-[12px] font-bold text-[#344054]">{name}</span>
              <span className="shrink-0 rounded-full bg-[#F2F4F6] px-2 py-1 text-[10px] font-bold tabular-nums text-[#667085]">{counts.get(name)}권</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
