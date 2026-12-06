import { useEffect, useState } from 'react';

export type BookCoverSize = 'sm' | 'md' | 'lg';

type BookCoverProps = {
  src?: string | null;
  coverUrl?: string | null;
  alt: string;
  className: string;
  publisher?: string | null;
  grade?: string | null;
  subject?: string | null;
  size?: BookCoverSize;
};

function getSubjectLabel(subject?: string | null): string {
  const value = (subject ?? '').trim();
  if (/수학|math/i.test(value)) return '수학';
  if (/영어|english/i.test(value)) return '영어';
  if (/국어|korean/i.test(value)) return '국어';
  if (/과학|science/i.test(value)) return '과학';
  if (/사회|역사|도덕|지리|정치|경제|social/i.test(value)) return '사회';
  return value.split(/[\s·,/]+/).filter(Boolean)[0]?.slice(0, 5) || '교재';
}

export function BookCover({ src, coverUrl, alt, className, publisher, grade, subject, size = 'md' }: BookCoverProps) {
  const imageUrl = coverUrl ?? src;
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [imageUrl]);
  if (imageUrl?.trim() && !failed) {
    return <img loading="lazy" decoding="async" referrerPolicy="no-referrer" src={imageUrl} alt={alt} onError={() => setFailed(true)} className={`book-cover-image book-cover-size-${size} object-cover transition-transform duration-300 group-hover:scale-[1.03] ${className}`} />;
  }

  const isCompact = size === 'sm';
  return (
    <div role="img" aria-label={`${publisher?.trim() || '출판사 미등록'} ${getSubjectLabel(subject)} 교재 표지`} className={`book-cover-image book-cover-size-${size} relative isolate flex flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#FAFBFD_0%,#F1F3F6_100%)] p-3 text-left shadow-[4px_7px_9px_rgba(25,31,40,.13)] before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-[6px] before:bg-gradient-to-r before:from-black/15 before:via-white/40 before:to-transparent ${className}`}>
      {isCompact ? (
        <div className="relative z-0 flex h-full min-h-0 flex-col items-center justify-center gap-1 text-center">
          <span className="max-w-full truncate text-[8px] font-semibold text-[#596270]">{publisher?.trim() || '답지모음'}</span>
          <span className="text-[21px] font-extrabold leading-none tracking-[-.06em] text-[#253247]">{getSubjectLabel(subject)}</span>
        </div>
      ) : (
        <>
          <div className="relative z-0 border-b border-[#DDE1E6]/70 pb-2">
            <span className="block max-w-full truncate text-[8px] font-semibold tracking-[-.01em] text-[#596270]">{publisher?.trim() || '답지모음'}</span>
          </div>
          <div className="relative z-0 flex flex-1 items-center py-2">
            <span className="line-clamp-3 break-keep text-[13px] font-extrabold leading-[1.34] tracking-[-.045em] text-[#191F28]/35">{alt}</span>
          </div>
          <div className="relative z-0 border-t border-[#DDE1E6]/70 pt-2">
            <span className="block truncate text-[8px] font-semibold text-[#6B7684]">{[grade, subject].filter(Boolean).join(' · ') || '학습 교재'}</span>
          </div>
        </>
      )}
    </div>
  );
}

// Backward-compatible export while existing consumers migrate to BookCover.
export const BookThumbnail = BookCover;
