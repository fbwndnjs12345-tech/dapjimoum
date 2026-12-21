import { useState } from 'react';
import { Bookmark, BookOpen, Home, MoreHorizontal, Search, X, Send, Info, ShieldCheck } from 'lucide-react';

type Props = { currentRoute: string; navigateTo: (path: string) => void; onRequestBook: () => void };

export function MobileNavigation({ currentRoute, navigateTo, onRequestBook }: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const active = (path: string) => path === '/' ? currentRoute === '/' : currentRoute === path || currentRoute.startsWith(path + '/');
  const go = (path: string) => { setMoreOpen(false); navigateTo(path); };
  return (
    <>
      {moreOpen && <div className="mobile-more-backdrop" onClick={() => setMoreOpen(false)}>
        <section className="mobile-more-sheet" role="dialog" aria-modal="true" aria-label="더보기 메뉴" onClick={event => event.stopPropagation()}>
          <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-extrabold text-[#26354A]">더보기</p><p className="text-[11px] text-[#8B9AAF]">답지모음 서비스 안내</p></div><button type="button" aria-label="닫기" onClick={() => setMoreOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-[#F0F4FA] text-[#718096]"><X className="h-4 w-4"/></button></div>
          <button type="button" onClick={() => { setMoreOpen(false); onRequestBook(); }}><Send/>찾는 교재·답지 요청</button>
          <button type="button" onClick={() => go('/about')}><Info/>서비스 소개</button>
          <button type="button" onClick={() => go('/privacy')}><ShieldCheck/>개인정보처리방침</button>
        </section>
      </div>}
      <nav className="mobile-bottom-nav" aria-label="모바일 주요 메뉴">
        <button type="button" onClick={() => go('/')} aria-current={active('/') ? 'page' : undefined}><Home/><span>홈</span></button>
        <button type="button" onClick={() => go('/search')} aria-current={active('/search') ? 'page' : undefined}><Search/><span>교재 검색</span></button>
        <button type="button" onClick={() => go('/bookmarks')} aria-current={active('/bookmarks') ? 'page' : undefined}><Bookmark/><span>저장한 교재</span></button>
        <button type="button" onClick={() => setMoreOpen(true)} aria-expanded={moreOpen}><MoreHorizontal/><span>더보기</span></button>
      </nav>
    </>
  );
}
