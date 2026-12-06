import { Bookmark, LogOut, Settings } from 'lucide-react';

type HeaderProps = {
  navigateTo: (path: string) => void;
  currentRoute: string;
  bookmarks: string[];
  isAdminLoggedIn: boolean;
  onLogout: () => void | Promise<void>;
  onRequestBook: () => void;
};

export function Header({ navigateTo, currentRoute, bookmarks, isAdminLoggedIn, onLogout, onRequestBook }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 min-h-16 border-b border-[#F2F4F6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <button type="button" onClick={() => navigateTo('/')} className="group flex select-none items-center gap-2.5 text-left">
          <span className="text-lg font-bold tracking-tight text-[#191F28] transition-colors group-hover:text-[#3182F6]">답지모음</span>
        </button>
        <nav aria-label="주요 메뉴" className="flex w-full items-center justify-between gap-1 overflow-x-auto text-sm font-medium text-[#4E5968] sm:w-auto sm:justify-end sm:gap-3">
          <button type="button" onClick={() => navigateTo('/search')} aria-current={currentRoute === '/search' ? 'page' : undefined} className={`min-h-10 whitespace-nowrap rounded-xl px-3 py-2 transition-all ${currentRoute === '/search' ? 'bg-[#F2F4F6] font-bold text-[#191F28]' : 'hover:bg-[#F9FAFB] hover:text-[#191F28]'}`}>교재 검색</button>
          <button type="button" onClick={() => navigateTo('/bookmarks')} title="저장한 교재" aria-current={currentRoute === '/bookmarks' ? 'page' : undefined} className={`flex min-h-10 items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 transition-all ${currentRoute === '/bookmarks' ? 'bg-[#F2F4F6] font-bold text-[#3182F6]' : 'hover:bg-[#F9FAFB] hover:text-[#191F28]'}`}>
            <Bookmark className="h-4 w-4" /><span className="hidden sm:inline">저장한 교재</span>
            {bookmarks.length > 0 && <span className="min-w-[18px] rounded-full bg-[#3182F6] px-1.5 text-center text-[11px] font-bold text-white">{bookmarks.length}</span>}
          </button>
          <button type="button" onClick={onRequestBook} className="min-h-10 whitespace-nowrap rounded-xl bg-[#3182F6] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1B64DA]">교재 요청</button>
          {isAdminLoggedIn && <div className="flex shrink-0 items-center gap-1 border-l border-[#F2F4F6] pl-2 sm:gap-2 sm:pl-3">
            <button type="button" onClick={() => navigateTo('/admin')} className="flex min-h-10 items-center gap-1 rounded-xl bg-[#E8F3FF] px-3 py-2 text-xs font-bold text-[#1B64DA] transition-colors hover:bg-[#D4E8FF]"><Settings className="h-3.5 w-3.5" /><span>관리자</span></button>
            <button type="button" onClick={() => { void onLogout(); }} className="flex min-h-10 min-w-10 items-center justify-center p-2 text-[#8B95A1] transition-colors hover:text-[#191F28]" title="로그아웃" aria-label="로그아웃"><LogOut className="h-4 w-4" /></button>
          </div>}
        </nav>
      </div>
    </header>
  );
}
