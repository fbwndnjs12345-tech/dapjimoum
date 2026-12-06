import { Bookmark, Search, Send } from 'lucide-react';

type HeaderProps = {
  navigateTo: (path: string) => void;
  currentRoute: string;
  bookmarks: string[];
  isAdminLoggedIn: boolean;
  onLogout: () => void | Promise<void>;
  onRequestBook: () => void;
};

export function Header({ navigateTo, currentRoute, bookmarks, onRequestBook }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 h-14">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center justify-between px-4 sm:px-6">
        <button type="button" onClick={() => navigateTo('/')} className="flex items-center gap-2 text-left">
          <span className="grid h-8 w-8 place-items-center rounded-[11px] bg-[#191F28] text-sm font-black text-white">답</span>
          <span className="text-[17px] font-extrabold tracking-[-.04em] text-[#191F28]">답지모음</span>
        </button>
        <nav aria-label="주요 메뉴" className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={() => navigateTo('/search')} aria-label="교재 검색" aria-current={currentRoute === '/search' ? 'page' : undefined} className={`grid h-10 w-10 place-items-center rounded-full hover:bg-[#F1F3F6] ${currentRoute === '/search' ? 'text-[#1F8CE6]' : 'text-[#4E5968]'}`}>
            <Search className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => navigateTo('/bookmarks')} title="저장한 교재" aria-label="저장한 교재" aria-current={currentRoute === '/bookmarks' ? 'page' : undefined} className={`relative grid h-10 w-10 place-items-center rounded-full hover:bg-[#F1F3F6] ${currentRoute === '/bookmarks' ? 'text-[#1F8CE6]' : 'text-[#4E5968]'}`}>
            <Bookmark className="h-5 w-5" />
            {bookmarks.length > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-[#1F8CE6] px-1 text-center text-[10px] font-bold leading-4 text-white">{bookmarks.length}</span>}
          </button>
          <button type="button" onClick={onRequestBook} className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#191F28] px-3 text-[11px] font-bold text-white hover:bg-[#303946] sm:px-3.5">
            <Send className="h-3.5 w-3.5" /><span>교재 요청</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
