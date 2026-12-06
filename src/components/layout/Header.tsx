import { Bookmark, Search } from 'lucide-react';

type HeaderProps = {
  navigateTo: (path: string) => void;
  currentRoute: string;
  bookmarks: string[];
  isAdminLoggedIn: boolean;
  onLogout: () => void | Promise<void>;
  onRequestBook: () => void;
};

export function Header({ navigateTo, currentRoute, bookmarks }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 h-14 border-b-0 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center justify-between px-4 sm:px-6">
        <button type="button" onClick={() => navigateTo('/')} className="flex items-center gap-2 text-left">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#1E6BFF] text-sm font-black text-white">답</span>
          <span className="text-[17px] font-extrabold tracking-[-.04em] text-[#191F28]">답지모음</span>
        </button>
        <nav aria-label="주요 메뉴" className="flex items-center gap-2">
          <button type="button" onClick={() => navigateTo('/search')} aria-label="교재 검색" aria-current={currentRoute === '/search' ? 'page' : undefined} className="grid h-10 w-10 place-items-center rounded-full text-[#4E5968] hover:bg-[#F2F4F6] active:scale-95">
            <Search className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => navigateTo('/bookmarks')} title="저장한 교재" aria-label="저장한 교재" aria-current={currentRoute === '/bookmarks' ? 'page' : undefined} className="relative grid h-10 w-10 place-items-center rounded-full text-[#4E5968] hover:bg-[#F2F4F6] active:scale-95">
            <Bookmark className="h-5 w-5" />
            {bookmarks.length > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-[#1E6BFF] px-1 text-center text-[10px] font-bold leading-4 text-white">{bookmarks.length}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
