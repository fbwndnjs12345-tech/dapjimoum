import { useEffect, useState } from 'react';

type BookThumbnailProps = { src?: string | null; alt: string; className: string; publisher?: string | null };

export function BookThumbnail({ src, alt, className, publisher }: BookThumbnailProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const validSrc = Boolean(src?.trim()) && !failed;

  if (!validSrc) {
    return (
      <div role="img" aria-label={`${alt} 표지 대체 이미지`} className={`flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F2F4F7] to-[#E4E7EC] p-3 text-center ${className}`}>
        <span className="mb-2 max-w-full truncate rounded bg-white/80 px-2 py-1 text-[9px] font-bold tracking-wide text-[#667085]">{publisher?.trim() || '답지모음'}</span>
        <span className="line-clamp-4 break-keep text-xs font-extrabold leading-relaxed text-[#344054]">{alt}</span>
        <span className="mt-3 text-[9px] font-semibold tracking-[0.18em] text-[#98A2B3]">BOOK COVER</span>
      </div>
    );
  }

  return <img loading="lazy" decoding="async" src={src!} alt={alt} onError={() => setFailed(true)} className={className} />;
}
