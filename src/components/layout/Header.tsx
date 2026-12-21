import { Bookmark, Search, Send } from 'lucide-react';

type HeaderProps = {
  navigateTo: (path: string) => void;
  currentRoute: string;
  bookmarks: string[];
  isAdminLoggedIn: boolean;
  onLogout: () => void | Promise<void>;
  onRequestBook: () => void;
  onCategorySelect?: (category: string) => void;
};

export function Header({ navigateTo, currentRoute, bookmarks, onRequestBook, onCategorySelect }: HeaderProps) {
  const categories = [{label:'전체 교재',query:''},{label:'중등',query:'중'},{label:'고등',query:'고'},{label:'수능·모의고사',query:'수능'}];
  return <header className="site-header sticky top-0 z-50">
    <div className="site-header-inner mx-auto flex h-full w-full max-w-[1240px] items-center justify-between px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-7">
        <button type="button" onClick={() => navigateTo('/')} className="site-wordmark" aria-label="답지모음 홈">답지모음</button>
        <nav className="site-category-nav" aria-label="교재 카테고리">{categories.map(item => <button type="button" key={item.label} onClick={() => { onCategorySelect?.(item.query); navigateTo('/search'); }} aria-current={currentRoute==='/' && item.query===''?'page':undefined}>{item.label}</button>)}</nav>
      </div>
      <nav className="site-actions" aria-label="사용자 메뉴">
        <button type="button" className="site-icon-action" aria-label="교재 검색" onClick={() => navigateTo('/search')}><Search/></button>
        <button type="button" className="site-bookmark-action" onClick={() => navigateTo('/bookmarks')}><Bookmark/> <span>내 보관함</span>{bookmarks.length>0 && <i>{bookmarks.length}</i>}</button>
        <button type="button" className="site-request-action" onClick={onRequestBook}><Send/> 답지 요청</button>
      </nav>
    </div>
  </header>;
}
