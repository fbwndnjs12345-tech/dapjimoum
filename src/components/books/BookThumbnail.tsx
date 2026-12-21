import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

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
  const subjectLabel = getSubjectLabel(subject);
  const palette = /수학/.test(subjectLabel) ? { bg: '#172554', ink: '#DBEAFE', accent: '#60A5FA' }
    : /영어/.test(subjectLabel) ? { bg: '#312E81', ink: '#E0E7FF', accent: '#A5B4FC' }
    : /국어/.test(subjectLabel) ? { bg: '#7F1D1D', ink: '#FEE2E2', accent: '#FDA4AF' }
    : /과학/.test(subjectLabel) ? { bg: '#064E3B', ink: '#D1FAE5', accent: '#6EE7B7' }
    : /사회/.test(subjectLabel) ? { bg: '#78350F', ink: '#FEF3C7', accent: '#FCD34D' }
    : { bg: '#164E63', ink: '#CFFAFE', accent: '#67E8F9' };
  return (
    <div role="img" aria-label={`${publisher?.trim() || '출판사 미등록'} ${subjectLabel} 교재 표지`}
      className={`book-cover-image book-cover-size-${size} book-cover-generated relative isolate flex flex-col justify-between overflow-hidden p-3 text-left shadow-[4px_7px_9px_rgba(15,23,42,.16)] ${className}`}
      style={{ background: `linear-gradient(145deg, ${palette.bg}, #0F172A)`, color: palette.ink, ['--cover-accent' as string]: palette.accent }}>
      <div className="relative z-0 flex items-center justify-between gap-2 border-b pb-2" style={{ borderColor: palette.accent + '55' }}>
        <span className="max-w-full truncate text-[9px] font-bold tracking-wide">{publisher?.trim() || 'STUDY LIBRARY'}</span>
        <span className="text-[8px] font-extrabold opacity-70">STUDY</span>
      </div>
      <div className="relative z-0 flex flex-1 flex-col justify-center gap-3 py-3">
        {!isCompact && <span className="h-1 w-8 rounded-full" style={{ background: palette.accent }} />}
        <strong className={`break-keep font-black leading-[1.28] tracking-[-.055em] ${isCompact ? 'line-clamp-3 text-[10px]' : 'line-clamp-4 text-[clamp(14px,1.45vw,22px)]'}`}>{alt}</strong>
        {!isCompact && <span className="text-[10px] font-semibold opacity-75">{grade || '학습 교재'}</span>}
      </div>
      <div className="relative z-0 flex items-center justify-between border-t pt-2" style={{ borderColor: palette.accent + '55' }}>
        <span className="text-[9px] font-extrabold">{subjectLabel}</span>
        <BookOpen aria-hidden="true" className="h-4 w-4" style={{ color: palette.accent }} />
      </div>
    </div>
  );
}}

// Backward-compatible export while existing consumers migrate to BookCover.
export const BookThumbnail = BookCover;
