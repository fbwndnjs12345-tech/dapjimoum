import type { MouseEvent } from 'react';

type FooterProps = { navigateTo: (path: string) => void; onRequestBook: () => void };
const footerLinks = [
  { href:'/about', label:'서비스 소개' },
  { href:'/terms', label:'이용약관' },
  { href:'/privacy', label:'개인정보처리방침' },
  { href:'/copyright', label:'저작권 안내' },
  { href:'/contact', label:'문의' }
];
export function Footer({ navigateTo }: FooterProps) {
  const handleLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); navigateTo(href);
  };
  return <footer className="site-footer"><div className="site-footer-inner">
    <div><strong>답지모음</strong><p>STUDY LIBRARY</p></div>
    <nav aria-label="서비스 안내">{footerLinks.map(link=><a key={link.href} href={link.href} onClick={event=>handleLink(event,link.href)}>{link.label}</a>)}</nav>
    <p className="site-copyright-note">본 서비스는 저작권법을 준수하며, 모든 학습 자료는 각 출판사 공식 홈페이지의 원본 링크로 직접 연결됩니다.</p>
    <small>© 2026 답지모음. All rights reserved.</small>
  </div></footer>;
}
