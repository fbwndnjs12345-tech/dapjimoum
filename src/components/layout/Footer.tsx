import type { MouseEvent } from 'react';

type FooterProps = { navigateTo: (path: string) => void; onRequestBook: () => void };
const footerLinks = [
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/terms', label: '이용약관' },
  { href: '/copyright', label: '저작권·링크 정책' },
  { href: '/contact', label: '문의' },
];

export function Footer({ navigateTo, onRequestBook }: FooterProps) {
  const handleInternalLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateTo(href);
  };
  return (
    <footer className="mt-12 bg-white py-7">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 text-[11px] text-[#8B95A1] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-extrabold tracking-[-.03em] text-[#191F28]">답지모음</p>
          <p>© 2026 답지모음. All rights reserved.</p>
        </div>
        <nav aria-label="사이트 정책 및 문의" className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold">
          {footerLinks.map(link => <a key={link.href} href={link.href} onClick={event => handleInternalLink(event, link.href)} className="transition-colors hover:text-[#1F8CE6]">{link.label}</a>)}
          <button type="button" onClick={onRequestBook} className="font-semibold transition-colors hover:text-[#1F8CE6]">교재 요청</button>
          <a href="mailto:contact@dapjimoum.com" className="transition-colors hover:text-[#1F8CE6]">공식 문의 메일</a>
        </nav>
      </div>
    </footer>
  );
}
