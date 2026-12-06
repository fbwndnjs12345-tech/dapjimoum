import { Bookmark, BookmarkCheck, ChevronRight } from 'lucide-react';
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

export function BookCard({ book, linksCount, verifiedCount = 0, isBookmarked, onOpen, onToggleBookmark }: BookCardProps) {
  return (
    <article onClick={onOpen} className="book-card group relative flex h-full cursor-pointer flex-col">
      <button type="button" onClick={event => { event.stopPropagation(); onToggleBookmark(event); }} aria-label={isBookmarked ? '저장 목록에서 제거' : '교재 저장'} aria-pressed={isBookmarked} className="bookmark-button absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-[#6B7684] shadow-sm hover:text-[#1E6BFF]">
        {isBookmarked ? <BookmarkCheck className="h-[17px] w-[17px] fill-[#1E6BFF] text-[#1E6BFF]" /> : <Bookmark className="h-[17px] w-[17px]" />}
      </button>
      <div className="book-cover-stage flex min-h-[218px] items-center justify-center px-5 py-5">
        <BookThumbnail src={book.thumbnail_url} alt={book.title} publisher={book.publisher} className="book-cover-image h-[190px] w-[145px] object-contain" />
      </div>
      <div className="book-card-content flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="book-meta-tag max-w-full truncate px-2 py-1 text-[10px] font-extrabold">{book.publisher || '출판사 미등록'}</span>
          <span className="rounded-md bg-[#F2F4F6] px-2 py-1 text-[10px] font-semibold text-[#6B7684]">{[book.grade, book.semester].filter(Boolean).join(' · ') || '학년 미등록'}</span>
        </div>
        <h3 className="line-clamp-2 min-h-[2.7rem] text-sm font-bold leading-[1.4] tracking-[-.025em] text-[#191F28] group-hover:text-[#1E6BFF]">
          <a href={`/books/${encodeURIComponent(book.id)}/`} onClick={event => { event.preventDefault(); event.stopPropagation(); onOpen(); }} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E6BFF]">{book.title}</a>
        </h3>
        <p className="book-description text-[11px] font-medium text-[#8B95A1]">{[book.subject, book.grade, book.semester].filter(Boolean).join(' · ') || '교재 분류 미등록'}</p>
        <div className="book-card-footer mt-auto flex items-center justify-between gap-2 border-t border-[#F2F4F6] pt-3 text-[11px] font-semibold text-[#6B7684]">
          <span>답지 <strong className="text-[#191F28]">{linksCount}</strong>개{verifiedCount > 0 ? <span className="ml-1 text-[#1E6BFF]">· 확인됨</span> : null}</span>
          <span className="flex shrink-0 items-center gap-0.5 font-bold text-[#1E6BFF]">답지 보기 <ChevronRight className="h-3.5 w-3.5" /></span>
        </div>
      </div>
    </article>
  );
}
