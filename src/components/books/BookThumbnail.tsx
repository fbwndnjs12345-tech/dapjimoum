import { useEffect, useState } from 'react';

type BookThumbnailProps = { src?: string | null; alt: string; className: string; publisher?: string | null; grade?: string | null; subject?: string | null };

export function BookThumbnail({ src, alt, className, publisher, grade, subject }: BookThumbnailProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src?.trim() && !failed) {
    return <img loading="lazy" decoding="async" referrerPolicy="no-referrer" src={src} alt={alt} onError={() => setFailed(true)} className={`book-cover-image object-cover transition-transform duration-300 group-hover:scale-[1.03] ${className}`} />;
  }
  return (
    <div role="img" aria-label={`${alt} 표지 대체 이미지`} className={`book-cover-image relative isolate flex flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#FAFBFD_0%,#F1F3F6_100%)] p-3 text-left shadow-[4px_7px_9px_rgba(25,31,40,.13)] before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-[6px] before:bg-gradient-to-r before:from-black/15 before:via-white/40 before:to-transparent ${className}`}>
      <div className="relative z-0 border-b border-[#DDE1E6]/70 pb-2">
        <span className="block max-w-full truncate text-[8px] font-semibold tracking-[-.01em] text-[#596270]">{publisher?.trim() || '답지모음'}</span>
      </div>
      <div className="relative z-0 py-2">
        <span className="line-clamp-4 break-keep text-[13px] font-extrabold leading-[1.34] tracking-[-.045em] text-[#191F28]">{alt}</span>
      </div>
      <div className="relative z-0 border-t border-[#DDE1E6]/70 pt-2">
        <span className="block truncate text-[8px] font-semibold text-[#6B7684]">{[grade, subject].filter(Boolean).join(' · ') || '학습 교재'}</span>
      </div>
    </div>
  );
}
