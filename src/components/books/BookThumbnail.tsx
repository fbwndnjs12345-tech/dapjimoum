import { useEffect, useState } from 'react';

type BookThumbnailProps = { src?: string | null; alt: string; className: string; publisher?: string | null };

export function BookThumbnail({ src, alt, className, publisher }: BookThumbnailProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (src?.trim() && !failed) {
    return <img loading="lazy" decoding="async" referrerPolicy="no-referrer" src={src} alt={alt} onError={() => setFailed(true)} className={className} />;
  }
  return (
    <div role="img" aria-label={`${alt} 표지 대체 이미지`} className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F7FAFF] via-white to-[#EAF2FF] p-3 text-left shadow-[5px_8px_14px_rgba(25,31,40,.16)] before:absolute before:inset-y-0 before:left-0 before:w-[5px] before:bg-gradient-to-r before:from-[#B8C8E0] before:to-white/70 ${className}`}>
      <div className="relative flex items-center justify-between gap-1 border-b border-[#DCE8F8] pb-2">
        <span className="max-w-full truncate text-[8px] font-extrabold tracking-wide text-[#1E6BFF]">{publisher?.trim() || '답지모음'}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#1E6BFF]" />
      </div>
      <div className="relative py-2">
        <div className="mb-3 h-1 w-9 rounded-full bg-[#1E6BFF]" />
        <span className="line-clamp-4 break-keep text-[13px] font-black leading-[1.35] tracking-[-.05em] text-[#202D42]">{alt}</span>
      </div>
      <div className="relative flex items-end justify-between border-t border-[#DCE8F8] pt-2">
        <span className="text-[7px] font-bold tracking-[.16em] text-[#6B7684]">STUDY EDITION</span>
        <span className="text-[8px] font-black text-[#1E6BFF]">BOOK</span>
      </div>
      <div className="pointer-events-none absolute -right-7 top-1/3 h-20 w-20 rounded-full border-[10px] border-[#1E6BFF]/[.06]" />
    </div>
  );
}
