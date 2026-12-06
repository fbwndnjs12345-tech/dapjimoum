import { Bookmark, BookmarkCheck, Check, ChevronRight } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { Book } from '../../types/book';
import { BookThumbnail } from './BookThumbnail';

type BookCardProps = {
  book: Book;
  linksCount: number;
  verifiedCount?: number;
  isBookmarked: boolean;
  variant?: 'home' | 'search';
  onOpen: () => void;
  onToggleBookmark: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function BookCard({ book, linksCount, verifiedCount = 0, isBookmarked, variant = 'search', onOpen, onToggleBookmark }: BookCardProps) {
  return (
    <article onClick={onOpen} className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#E5E8EB] bg-white shadow-sm transition-all hover:border-[#3182F6] hover:shadow-lg">
      <button type="button" onClick={event => { event.stopPropagation(); onToggleBookmark(event); }} aria-label={isBookmarked ? '저장 목록에서 제거' : '교재 저장'} aria-pressed={isBookmarked} className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2 text-[#8B95A1] shadow-sm transition-colors hover:text-[#3182F6]">
        {isBookmarked ? <BookmarkCheck className="h-4 w-4 fill-[#3182F6] text-[#3182F6]" /> : <Bookmark className="h-4 w-4" />}
      </button>
      <div className={`flex items-center justify-center bg-[#F7F8FA] px-5 py-5 ${variant === 'home' ? 'min-h-[210px]' : 'min-h-[230px]'}`}>
        <BookThumbnail src={book.thumbnail_url} alt={book.title} publisher={book.publisher} className="h-[190px] w-[145px] rounded-xl border border-[#E5E8EB] bg-white object-contain shadow-sm transition-transform group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-[#E8F3FF] px-2 py-0.5 text-[10px] font-extrabold text-[#1B64DA]">{book.publisher || '출판사 미등록'}</span>
          <span className="rounded-md bg-[#F2F4F6] px-1.5 py-0.5 text-[10px] font-bold text-[#6B7684]">{[book.grade, book.semester].filter(Boolean).join(' · ') || '학년 미등록'}</span>
        </div>
        <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug text-[#191F28] transition-colors group-hover:text-[#3182F6]">
          <a href={`/books/${encodeURIComponent(book.id)}/`} onClick={event => { event.preventDefault(); event.stopPropagation(); onOpen(); }} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3182F6]">{book.title}</a>
        </h3>
        <p className="text-[11px] font-semibold text-[#8B95A1]">{[book.subject, book.grade, book.semester].filter(Boolean).join(' · ') || '교재 분류 미등록'}</p>
        <div className="mt-auto flex items-center justify-between border-t border-[#F2F4F6] pt-3 text-xs font-semibold text-[#6B7684]">
          <div className="flex items-center gap-2"><span>답지 링크 <strong className="text-[#191F28]">{linksCount}</strong>개</span>{verifiedCount > 0 && <span className="flex items-center gap-0.5 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[10px] font-bold text-[#12B76A]"><Check className="h-3 w-3" />검증완료</span>}</div>
          <span className="flex items-center gap-0.5 font-bold text-[#3182F6]">답지 확인 <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
        </div>
      </div>
    </article>
  );
}
