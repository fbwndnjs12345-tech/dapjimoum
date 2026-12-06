
import { useEffect, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';

import { useAppContext } from '../../state/useAppContext';
import { BookCard } from '../../components/books/BookCard';
import { Hero } from '../../components/home/Hero';
import { SubjectNavigation } from '../../components/home/SubjectNavigation';
import type { Book } from '../../types/book';
import { isPlaceholderBook } from '../../lib/catalog';

export function HomePage() {
    const {bookmarks, searchQuery, setSearchQuery, setPublisherFilter, setIsRequestModalOpen, navigateTo, toggleBookmark} = useAppContext();
    const [homeBooks, setHomeBooks] = useState<Book[]>([]);
    const [homeLinkCounts, setHomeLinkCounts] = useState<Array<{ book_id: string; link_count: number; click_count: number }>>([]);
    
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
      let isActive = true;

      const loadBooks = async () => {
        const hasSupabaseConfig = Boolean(
          import.meta.env.NEXT_PUBLIC_SUPABASE_URL &&
          import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        );

        if (!hasSupabaseConfig) {
          if (isActive) { setLoadError('Supabase 환경 변수를 확인해 주세요.'); setIsLoading(false); }
          return;
        }

        try {
          const [{ getBooksPage, getBooksByIds }, { getPublicAnswerLinkCounts }] = await Promise.all([
            import('../../lib/supabase/books'),
            import('../../lib/supabase/answerLinks')
          ]);
          const [counts, recentBooks] = await Promise.all([getPublicAnswerLinkCounts().catch(() => []), getBooksPage(0, 40)]);
          const eligibleCounts = counts.filter(item => item.link_count > 0);
          const prioritizedBooks = eligibleCounts.length ? await getBooksByIds(eligibleCounts.map(item => item.book_id)) : [];
          const prioritizedIds = new Set(prioritizedBooks.map(book => book.id));
          const prioritized = [...prioritizedBooks.filter(book => !isPlaceholderBook(book)).sort((a,b) => (counts.find(item => item.book_id === b.id)?.link_count ?? 0) - (counts.find(item => item.book_id === a.id)?.link_count ?? 0) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()), ...recentBooks.filter(book => !isPlaceholderBook(book) && !prioritizedIds.has(book.id))].slice(0,8);
          if (isActive) { setHomeBooks(prioritized); setHomeLinkCounts(counts); setLoadError(''); }
        } catch (error) {
          if (isActive) {
            setHomeBooks([]);
            setHomeLinkCounts([]);
            setLoadError(error instanceof Error ? error.message : '교재 정보를 불러오지 못했습니다.');
          }
        } finally {
          if (isActive) setIsLoading(false);
        }
      };

      void loadBooks();
      return () => { isActive = false; };
    }, [reloadKey]);

    const popularBooks = homeBooks;

    return (
      <div className="home-shell flex flex-col gap-10 pb-20 pt-6">
        <Hero query={searchQuery} onQueryChange={setSearchQuery} onSearch={() => navigateTo('/search')} suggestions={['마더텅', '쎈', '오투', '완자', 'EBS', '자이스토리']} />
        <SubjectNavigation books={homeBooks} status={isLoading ? 'loading' : loadError ? 'error' : 'success'} onViewAll={() => navigateTo('/search')} onSelect={(publisher) => { setPublisherFilter(publisher); navigateTo('/search'); }} />

        {/* Popular / Recommended Workbooks */}
        <section className="mx-auto w-full max-w-[1180px] space-y-4 px-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#191F28]">최근 등록된 교재</h2>
              <p className="text-xs text-[#8B95A1] mt-0.5">답지 연결이 있는 교재를 우선하고, 같은 조건에서는 최근 등록순으로 보여드립니다.</p>
            </div>
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="text-xs font-bold text-[#3182F6] bg-[#E8F3FF] px-3 py-1.5 rounded-full hover:bg-[#D4E8FF] transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>답지 요청하기</span>
            </button>
          </div>

          <div className="book-grid home-book-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {isLoading ? (
              Array.from({ length: 8 }, (_, index) => (
                <div key={index} aria-hidden="true" className="overflow-hidden rounded-3xl border border-[#E5E8EB] bg-white">
                  <div className="flex min-h-[210px] items-center justify-center bg-[#F7F8FA] p-5">
                    <div className="h-[190px] w-[145px] animate-pulse rounded-xl bg-[#E5E8EB]" />
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-24 animate-pulse rounded bg-[#E5E8EB]" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-[#E5E8EB]" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#F2F4F6]" />
                    <div className="mt-4 h-8 animate-pulse rounded border-t border-[#F2F4F6] bg-[#F9FAFB]" />
                  </div>
                </div>
              ))
            ) : loadError ? (
              <div role="alert" className="sm:col-span-2 md:col-span-3 rounded-3xl border border-[#E5E8EB] bg-white p-8 text-center text-sm text-[#667085]">
                교재 정보를 불러오지 못했습니다. {loadError}
                <button type="button" onClick={() => setReloadKey(key => key + 1)} className="ml-2 font-bold text-[#191F28] underline">다시 시도</button>
              </div>
            ) : homeBooks.length === 0 ? (
              <div className="sm:col-span-2 md:col-span-3 rounded-3xl border border-[#E5E8EB] bg-white p-8 text-center text-sm text-[#8B95A1]">
                등록된 교재가 없습니다.
              </div>
            ) : popularBooks.map(book => {
              const bookLinkCount = homeLinkCounts.find(item => item.book_id === book.id)?.link_count ?? 0;
              const isBookmarked = bookmarks.includes(book.id);

              return <BookCard key={book.id} book={book} linksCount={bookLinkCount} isBookmarked={isBookmarked} variant="home" onOpen={() => navigateTo(`/books/${book.id}`, { id: book.id })} onToggleBookmark={(event) => toggleBookmark(book.id, event)} />;
            })}
          </div>
        </section>

        {/* Trust Notice Banner */}
        <section className="max-w-[1100px] mx-auto px-5">
          <div className="bg-[#F9FAFB] border border-[#E5E8EB] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3182F6]">
                <ShieldCheck className="w-4 h-4" />
                <span>원본 자료 링크 안내</span>
              </div>
              <h3 className="text-base font-bold text-[#191F28]">답지 원본 링크 안내</h3>
              <p className="text-xs text-[#6B7684] leading-relaxed max-w-2xl">
                답지 파일은 사이트에 저장하지 않습니다. 등록된 링크를 통해 자료가 있는 원본 페이지로 이동할 수 있습니다.
              </p>
            </div>
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="bg-[#191F28] hover:bg-[#333D4B] text-white px-5 py-3 rounded-2xl text-xs font-bold whitespace-nowrap shadow-md transition-colors"
            >
              답지 요청하기
            </button>
          </div>
        </section>
      </div>
    );
}
