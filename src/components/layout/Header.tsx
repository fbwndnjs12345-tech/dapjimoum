import { Bookmark, Search, Send, BookOpen } from 'lucide-react';

type HeaderProps = {
  navigateTo: (path: string) => void;
  currentRoute: string;
  bookmarks: string[];
  isAdminLoggedIn: boolean;
  onLogout: () => void | Promise<void>;
  onRequestBook: () => void;
};

export function Header({ navigateTo, currentRoute, bookmarks, onRequestBook }: HeaderProps) {
  const isActive = (path: string) => path === '/' ? currentRoute === '/' : currentRoute === path || currentRoute.startsWith(path + '/');
  return (
    <header className="site-header sticky top-0 z-50 h-14">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center justify-between px-4 sm:px-6">
        <button type="button" onClick={() => navigateTo('/')} className="brand-lockup flex items-center gap-2.5 text-left" aria-label="답지모음 홈">
          <span className="brand-mark grid h-9 w-9 place-items-center rounded-xl"><BookOpen className="h-[19px] w-[19px]" strokeWidth={2.3}/></span>
          <span><span className="block text-[17px] font-extrabold leading-5 tracking-[-.045em] text-[#26354A]">답지모음</span><span className="block text-[9px] font-bold tracking-[.08em] text-[#8B9AAF]">STUDY LIBRARY</span></span>
        </button>
        <nav aria-label="주요 메뉴" className="desktop-primary-nav flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={() => navigateTo('/')} aria-current={isActive('/') ? 'page' : undefined} className={`rounded-full px-4 py-2 text-xs font-bold ${isActive('/') ? 'is-current' : ''}`}>홈</button>
          <button type="button" onClick={() => navigateTo('/search')} aria-current={isActive('/search') ? 'page' : undefined} className={`rounded-full px-4 py-2 text-xs font-bold ${isActive('/search') ? 'is-current' : ''}`}><Search className="mr-1 inline h-3.5 w-3.5"/>교재 찾기</button>
          <button type="button" onClick={() => navigateTo('/bookmarks')} aria-current={isActive('/bookmarks') ? 'page' : undefined} className={`relative rounded-full px-4 py-2 text-xs font-bold ${isActive('/bookmarks') ? 'is-current' : ''}`}><Bookmark className="mr-1 inline h-3.5 w-3.5"/>보관함{bookmarks.length > 0 && <span className="ml-1.5 rounded-full bg-[#E5F2FF] px-1.5 py-0.5 text-[10px] text-[#3478C7]">{bookmarks.length}</span>}</button>
          <span className="mx-1 h-5 w-px bg-[#E8EDF3]"/>
          <button type="button" onClick={onRequestBook} className="request-book-button ml-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[11px] font-extrabold"><Send className="h-3.5 w-3.5"/>교재 요청</button>
        </nav>
      </div>
    </header>
  );
}
