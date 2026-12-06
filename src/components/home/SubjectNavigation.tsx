import { ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Book } from '../../types/book';

type SubjectNavigationProps = { books: Book[]; status: 'loading' | 'error' | 'success'; onSelect: (publisher: string) => void; onViewAll: () => void };
const publisherTints = ['#EBF3FE','#F2ECFF','#E8F7F1','#FFF3E8','#FCEEF3','#EAF5F5','#F3F1E9'];
const publisherColors = ['#1E6BFF','#7957D5','#16845B','#C36B22','#BD4D78','#267C83','#81713A'];

export function SubjectNavigation({ books, status, onSelect, onViewAll }: SubjectNavigationProps) {
  const counts = new Map<string, number>();
  books.forEach(book => { const name = book.publisher?.trim(); if (name) counts.set(name, (counts.get(name) ?? 0) + 1); });
  const publishers = [...counts.keys()].sort((a,b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b,'ko')).slice(0,7);
  return <section className="mx-auto w-full max-w-[1180px] space-y-4 px-5">
    <div className="flex items-center justify-between"><div><h2 className="text-base font-extrabold tracking-[-.03em] text-[#191F28]">출판사별 교재 찾기</h2><p className="mt-0.5 text-xs text-[#8B95A1]">출판사를 선택해 교재를 둘러보세요</p></div><button onClick={onViewAll} className="flex items-center gap-0.5 text-xs font-bold text-[#1E6BFF]">전체 보기 <ChevronRight className="h-4 w-4"/></button></div>
    {status === 'loading' ? <div className="flex gap-4">{Array.from({length:7},(_,i)=><div key={i} className="h-20 w-16 animate-pulse rounded-xl bg-[#F2F4F6]"/>)}</div> : status === 'error' ? <p role="alert" className="text-xs text-[#8B95A1]">출판사 데이터를 확인할 수 없습니다.</p> : publishers.length === 0 ? <p className="text-xs text-[#8B95A1]">등록된 교재가 없습니다.</p> : <div className="publisher-grid grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-7">{publishers.map((name,index)=><button key={name} onClick={()=>onSelect(name)} className="flex min-w-0 flex-col items-center gap-2 rounded-2xl p-3 text-center transition-colors hover:bg-[#F8F9FA]"><span className="publisher-avatar" style={{'--avatar-tint':publisherTints[index%publisherTints.length],'--avatar-color':publisherColors[index%publisherColors.length]} as CSSProperties}>{name.slice(0,1)}</span><span className="w-full truncate text-[11px] font-bold text-[#4E5968]">{name}</span><span className="text-[10px] text-[#ADB5BD]">{counts.get(name)}권</span></button>)}</div>}
  </section>;
}
