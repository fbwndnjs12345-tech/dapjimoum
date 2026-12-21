import { useEffect, useState } from 'react';
import type { AnswerLink, Book } from '../../types/book';
import { ExternalLink, AlertCircle, Link as LinkIcon, ArrowLeft, HelpCircle, Bookmark } from 'lucide-react';

import { useAppContext } from '../../state/useAppContext';
import { AnswerLinkCard } from '../../components/books/AnswerLinkCard';
import { BookCover } from '../../components/books/BookThumbnail';
import { BookCard } from '../../components/books/BookCard';
import { updateSeoMetadata } from '../../lib/seo';
import { isPlaceholderBook } from '../../lib/catalog';

function isHttpUrl(value?: string | null): value is string {
  if (!value) return false;
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
}

function formatBookDescription(value: string): string {
  return value.replace(/\s*(?=(?:\d+[.)]|[•▶])\s*)/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function getSubjectStudyGuide(subject?: string) {
  const value = (subject || '').toLowerCase();
  if (/수학|math/.test(value)) return '개념을 이해한 뒤 예제 풀이 과정을 따라가고, 유사 문제를 스스로 풀어 보세요. 오답은 계산 실수, 개념 이해 부족, 풀이 전략의 문제로 나누어 다시 확인하는 것이 좋습니다.';
  if (/영어|english/.test(value)) return '어휘와 문장 구조를 확인한 뒤 지문을 문단별로 읽고 핵심 내용과 연결 표현을 정리하세요. 정답뿐 아니라 오답 선택지가 성립하지 않는 이유도 지문 근거로 설명해 보세요.';
  if (/국어|korean/.test(value)) return '글의 갈래와 목적을 파악하고 중심 내용 및 문단 간 관계를 정리하세요. 문제를 풀 때는 선택지의 판단 근거가 되는 문장이나 표현을 지문에서 찾아 확인하세요.';
  if (/과학|science/.test(value)) return '용어 암기에 그치지 말고 개념 사이의 원인과 결과, 조건과 변화 과정을 연결해 이해하세요. 그림·표·실험 자료가 있다면 무엇을 비교하는지와 도출되는 결론을 직접 설명해 보세요.';
  if (/사회|역사|도덕|지리|정치|경제/.test(value)) return '핵심 용어를 실제 사례와 연결하고 사건·현상 사이의 원인과 결과 및 관점의 차이를 비교하세요. 지도·연표·통계는 제목과 단위를 확인한 뒤 근거를 정리하세요.';
  return '목차와 단원별 학습 목표를 먼저 확인하고, 핵심 개념을 읽은 뒤 예제와 연습 문제를 풀어 보세요. 학습 후에는 틀린 문항의 근거를 본문에서 다시 찾아 정리하면 복습에 도움이 됩니다.';
}

export function BookDetailPage() {
    const {setLinks, bookmarks, routeParams, setIsRequestModalOpen, setIsReportModalOpen, setReportTargetLink, navigateTo, toggleBookmark} = useAppContext();
    const bookId = routeParams.id;
    const [supabaseBook, setSupabaseBook] = useState<Book | null>();
    const [supabaseLinks, setSupabaseLinks] = useState<AnswerLink[] | undefined>();
    const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
    const [detailImages, setDetailImages] = useState<Array<{id:string;image_url:string;alt_text:string;caption:string}>>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLinksLoading, setIsLinksLoading] = useState(true);
    const [bookError, setBookError] = useState('');
    const [linksError, setLinksError] = useState('');

    useEffect(() => {
      let isCurrentRequest = true;
      if (bookId) {
        void import('../../lib/supabase/client').then(async ({ supabase }) => {
          const { data, error } = await supabase.from('book_images').select('id,image_url,alt_text,caption').eq('book_id', bookId).order('sort_order');
          if (!error && isCurrentRequest) setDetailImages((data ?? []) as Array<{id:string;image_url:string;alt_text:string;caption:string}>);
        }).catch(() => { if (isCurrentRequest) setDetailImages([]); });
      } else setDetailImages([]);
      setIsLoading(true);
      setBookError('');
      setLinksError('');

      const loadBook = async () => {
        const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = import.meta.env;
        if (!bookId || !NEXT_PUBLIC_SUPABASE_URL || !NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          setSupabaseBook(undefined);
          setSupabaseLinks(undefined);
          setRelatedBooks([]);
          setBookError('Supabase 환경 변수를 확인할 수 없어 교재 정보를 불러오지 못했습니다.');
          setLinksError('Supabase 환경 변수를 확인할 수 없어 답지 링크를 불러오지 못했습니다.');
          setIsLoading(false);
          setIsLinksLoading(false);
          return;
        }

        setIsLinksLoading(true);
        const bookRequest = import('../../lib/supabase/books')
          .then(({ getBookById }) => getBookById(bookId));
        const answerLinksRequest = import('../../lib/supabase/answerLinks')
          .then(({ getAnswerLinksByBookId }) => getAnswerLinksByBookId(bookId));

        let loadedBook: Book | null = null;
        try {
          const result = await bookRequest;
          loadedBook = result;
          if (isCurrentRequest) setSupabaseBook(result && !isPlaceholderBook(result) ? result : null);
        } catch (error) {
          if (isCurrentRequest) {
            setSupabaseBook(undefined);
            setBookError(error instanceof Error ? error.message : '교재 정보를 불러오지 못했습니다.');
          }
        } finally {
          if (isCurrentRequest) setIsLoading(false);
        }

        try {
          const result = await answerLinksRequest;
          if (isCurrentRequest) { setSupabaseLinks(result); setLinksError(''); }
        } catch (error) {
          if (isCurrentRequest) {
            setSupabaseLinks(undefined);
            setLinksError(error instanceof Error ? error.message : '답지 링크를 불러오지 못했습니다.');
          }
        } finally {
          if (isCurrentRequest) setIsLinksLoading(false);
        }

        if (loadedBook) {
          try {
            const { searchBooksPage } = await import('../../lib/supabase/books');
            const relatedBySubject = loadedBook.subject ? await searchBooksPage({ subject: loadedBook.subject }, 0, 8) : [];
            const relatedBySeries = loadedBook.series ? await searchBooksPage({ series: loadedBook.series }, 0, 8) : [];
            const relatedByPublisher = loadedBook.publisher ? await searchBooksPage({ publisher: loadedBook.publisher }, 0, 8) : [];
            const related = [...relatedBySubject, ...relatedBySeries, ...relatedByPublisher]
              .filter((candidate, index, all) => candidate.id !== loadedBook?.id && !isPlaceholderBook(candidate) && all.findIndex(item => item.id === candidate.id) === index)
              .slice(0, 4);
            if (isCurrentRequest) setRelatedBooks(related);
          } catch {
            if (isCurrentRequest) setRelatedBooks([]);
          }
        }
      };

      void loadBook();
      return () => { isCurrentRequest = false; };
    }, [bookId]);

    const book = supabaseBook;

    useEffect(() => {
      if (isLoading) return;
      const catalogFacts = [supabaseBook?.publisher, supabaseBook?.subject, supabaseBook?.grade, supabaseBook?.semester, supabaseBook?.series, supabaseBook?.edition]
        .filter(value => Boolean(value?.trim()));
      const hasPlaceholderText = /테스트|샘플|seed|example|예시|mock|placeholder/i.test([
        supabaseBook?.title, supabaseBook?.publisher, supabaseBook?.subject, supabaseBook?.grade,
        supabaseBook?.semester, supabaseBook?.series, supabaseBook?.edition, supabaseBook?.description
      ].join(' '));
      const seoReady = Boolean(
        supabaseBook &&
        supabaseBook.publisher &&
        catalogFacts.length >= 3 &&
        !hasPlaceholderText
      );

      if (!supabaseBook || !seoReady) {
        updateSeoMetadata({
          title: supabaseBook?.title ? `${supabaseBook.title} | 답지모음` : '교재를 찾을 수 없습니다 | 답지모음',
          description: '교재 정보와 등록된 답지 링크를 확인하세요.',
          path: `/books/${encodeURIComponent(bookId ?? '')}/`,
          robots: 'noindex, follow'
        });
        return;
      }

      const detailText = [supabaseBook.title, supabaseBook.publisher, supabaseBook.subject, supabaseBook.grade, supabaseBook.semester, supabaseBook.series, supabaseBook.edition, supabaseBook.description]
        .filter(Boolean).join(' · ').slice(0, 160);
      updateSeoMetadata({
        title: `${supabaseBook.title} 답지·교재 정보 | 답지모음`,
        description: detailText,
        path: `/books/${encodeURIComponent(supabaseBook.id)}/`,
        image: supabaseBook.thumbnail_url || undefined,
        structuredData: [
          {
            '@context': 'https://schema.org',
            '@type': 'Book',
            name: supabaseBook.title,
            ...(supabaseBook.publisher ? { publisher: { '@type': 'Organization', name: supabaseBook.publisher } } : {}),
            ...(supabaseBook.subject ? { genre: supabaseBook.subject } : {}),
            ...(supabaseBook.edition ? { bookEdition: supabaseBook.edition } : {}),
            ...(supabaseBook.description ? { description: supabaseBook.description } : {}),
            ...(supabaseBook.isbn13 ? { isbn: supabaseBook.isbn13 } : {}),
            ...(supabaseBook.author ? { author: { '@type': 'Person', name: supabaseBook.author } } : {}),
            ...(supabaseBook.published_at ? { datePublished: supabaseBook.published_at } : {}),
            ...(supabaseBook.page_count ? { numberOfPages: supabaseBook.page_count } : {}),
            ...(supabaseBook.list_price ? { offers: { '@type': 'Offer', price: supabaseBook.list_price, priceCurrency: 'KRW' } } : {}),
            inLanguage: 'ko'
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: '홈', item: window.location.origin },
              { '@type': 'ListItem', position: 2, name: supabaseBook.title, item: window.location.href.split('?')[0] }
            ]
          }
        ]
      });
    }, [bookId, isLoading, supabaseBook, supabaseLinks]);

    if (isLoading) {
      return (
        <div className="max-w-md mx-auto px-5 py-20 text-center space-y-4">
          <span className="inline-block w-8 h-8 border-2 border-[#E5E8EB] border-t-[#3182F6] rounded-full animate-spin" />
          <p className="text-sm font-bold text-[#191F28]">교재 정보를 불러오고 있습니다.</p>
        </div>
      );
    }

    if (bookError) {
      return (
        <div role="alert" className="max-w-md mx-auto px-5 py-20 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[#F04438] mx-auto" />
          <h2 className="text-lg font-bold text-[#191F28]">교재 정보를 불러오지 못했습니다</h2>
          <p className="break-words text-xs text-[#8B95A1]">{bookError}</p>
          <button onClick={() => window.location.reload()} className="px-5 py-2.5 bg-[#3182F6] text-white font-bold text-xs rounded-2xl">다시 시도</button>
        </div>
      );
    }

    if (book === null) {
      return (
        <div className="max-w-md mx-auto px-5 py-20 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[#F04438] mx-auto" />
          <h2 className="text-lg font-bold text-[#191F28]">공개 가능한 교재 정보가 없습니다</h2>
          <p className="text-xs text-[#8B95A1]">교재가 삭제되었거나 공개 카탈로그에 등록되지 않았습니다.</p>
          <button
            onClick={() => navigateTo('/search')}
            className="px-5 py-2.5 bg-[#3182F6] text-white font-bold text-xs rounded-2xl"
          >
            검색 목록으로 이동
          </button>
        </div>
      );
    }

    const bookLinks = supabaseLinks ?? [];
    const isBookmarked = bookmarks.includes(book.id);
    const handleAnswerLinkOpen = (link: AnswerLink) => {
      if (link.health_status === 'broken' || link.health_status === 'invalid_pdf') return;
      if (!link.url.startsWith('https://') && !link.url.startsWith('http://')) return;

      // Open synchronously from the click gesture so popup blockers do not delay navigation.
      window.open(link.url, '_blank', 'noopener,noreferrer');
      const clickId = crypto.randomUUID();
      void import('../../lib/supabase/answerLinks')
        .then(({ recordAnswerLinkClick }) => recordAnswerLinkClick(link.id, clickId))
        .then(clickCount => {
          setSupabaseLinks(current => current?.map(item =>
            item.id === link.id ? { ...item, click_count: clickCount } : item
          ));
          setLinks((current: AnswerLink[]) => current.map(item => item.id === link.id ? { ...item, click_count: clickCount } : item));
        })
        .catch(() => {
          // Navigation is independent from analytics; a failed count must not block the link.
        });
    };

    return (
      <div className="detail-page mx-auto w-full max-w-[1080px] space-y-6 px-5 py-6 sm:py-8">
        <button
          onClick={() => navigateTo('/search')}
          className="inline-flex items-center gap-2 text-sm text-[#667085] hover:text-[#191F28] font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          교재 목록
        </button>

        <section aria-labelledby="book-title" className="detail-hero rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <BookCover size="md" src={book.thumbnail_url} publisher={book.publisher} grade={book.grade} subject={book.subject} alt={book.title} className="h-28 w-21 shrink-0 rounded-lg object-cover sm:h-36 sm:w-28" />
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {book.subject && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{book.subject}</span>}
                {book.grade && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{book.grade}</span>}
              </div>
              <h1 id="book-title" className="text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">{book.title}</h1>
              <p className="mt-1.5 text-sm font-medium text-slate-500">{book.publisher}{book.series ? ` · ${book.series}` : ''}</p>
            </div>
            <button type="button" onClick={(event) => toggleBookmark(book.id, event)} aria-pressed={isBookmarked} className={`shrink-0 rounded-xl p-2.5 text-sm font-bold ${isBookmarked ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}><Bookmark className="h-5 w-5" /><span className="sr-only">{isBookmarked ? '저장됨' : '교재 저장'}</span></button>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-2 sm:hidden">
          {book.isbn13 && <span className="rounded-lg bg-white px-3 py-2 text-xs text-[#667085]">ISBN-13 <span className="font-mono tabular-nums font-semibold text-[#344054]">{book.isbn13}</span></span>}
          {isHttpUrl(book.book_url) && <a href={book.book_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 rounded-xl border border-[#D0D5DD] bg-white px-3 py-2 text-xs font-bold text-[#344054]">출판사·서점에서 교재 확인 <ExternalLink className="h-3.5 w-3.5" /></a>}
        </div>

        {/* Answer links are intentionally placed immediately below the book hero. */}
        <section className="detail-links space-y-4" aria-labelledby="answer-links-heading">
          <div className="flex items-center justify-between border-b border-[#F2F4F6] pb-3">
            <h2 id="answer-links-heading" className="text-lg font-bold text-[#191F28] flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-[#3182F6]" /> 답지 연결 주소 목록
            </h2>
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="text-xs font-bold text-[#8B95A1] hover:text-[#191F28] flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" /> 다른 답지 필요해요
            </button>
          </div>

          {isLinksLoading ? (
            <div className="bg-white rounded-3xl border border-[#E5E8EB] p-8 text-center space-y-3">
              <span className="inline-block w-7 h-7 border-2 border-[#E5E8EB] border-t-[#3182F6] rounded-full animate-spin" />
              <p className="text-sm font-bold text-[#191F28]">답지 링크를 불러오고 있습니다.</p>
            </div>
          ) : linksError ? (
            <div role="alert" className="bg-white rounded-3xl border border-[#E5E8EB] p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#191F28]">답지 링크를 불러오지 못했습니다.</p>
              <p className="break-words text-xs text-[#8B95A1]">{linksError}</p>
            </div>
          ) : bookLinks.length === 0 ? (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6 text-center">
              <p className="text-base font-extrabold text-slate-900">아직 등록된 답지 링크가 없어요.</p>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">요청해 주시면 출판사 공식 링크를 확인해 연결하겠습니다.</p>
              <button type="button" onClick={async () => {
                try {
                  const { supabase } = await import('../../lib/supabase/client');
                  const { data, error } = await supabase.functions.invoke('submit-user-submission', {
                    body: { submission_type: 'book_request', book_id: book.id, book_title: book.title, publisher: book.publisher || null }
                  });
                  if (error) throw error;
                  if (!data?.success) throw new Error(data?.error || '요청을 저장하지 못했습니다.');
                  window.dispatchEvent(new CustomEvent('dapji-toast', { detail: { message: '답지 등록 요청이 접수되었습니다.', type: 'success' } }));
                } catch (error) {
                  window.dispatchEvent(new CustomEvent('dapji-toast', { detail: { message: error instanceof Error ? error.message : '요청을 접수하지 못했습니다.', type: 'error' } }));
                }
              }} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-blue-700">1초 만에 답지 등록 요청하기</button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookLinks.map(link => (
                <AnswerLinkCard key={link.id} link={link} onReport={() => { setReportTargetLink(link); setIsReportModalOpen(true); }} onOpen={() => handleAnswerLinkOpen(link)} />
                    {/* Answer links are intentionally placed immediately below the book hero. */}
        <section className="detail-links space-y-4" aria-labelledby="answer-links-heading">
          <div className="flex items-center justify-between border-b border-[#F2F4F6] pb-3">
            <h2 id="answer-links-heading" className="text-lg font-bold text-[#191F28] flex items-center gap-2">
              <LinkIcon className="w-5 h-5 text-[#3182F6]" /> 답지 연결 주소 목록
            </h2>
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="text-xs font-bold text-[#8B95A1] hover:text-[#191F28] flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" /> 다른 답지 필요해요
            </button>
          </div>

          {isLinksLoading ? (
            <div className="bg-white rounded-3xl border border-[#E5E8EB] p-8 text-center space-y-3">
              <span className="inline-block w-7 h-7 border-2 border-[#E5E8EB] border-t-[#3182F6] rounded-full animate-spin" />
              <p className="text-sm font-bold text-[#191F28]">답지 링크를 불러오고 있습니다.</p>
            </div>
          ) : linksError ? (
            <div role="alert" className="bg-white rounded-3xl border border-[#E5E8EB] p-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#191F28]">답지 링크를 불러오지 못했습니다.</p>
              <p className="break-words text-xs text-[#8B95A1]">{linksError}</p>
            </div>
          ) : bookLinks.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E5E8EB] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[#191F28]">등록된 답지 링크가 아직 없습니다.</p>
              <p className="text-xs text-[#8B95A1]">현재 공개된 답지 링크가 없습니다. 아래 검색 버튼으로 다른 공개 자료도 확인할 수 있습니다.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <a href={"https://www.google.com/search?q=" + encodeURIComponent(book.title + " 답지")} target="_blank" rel="noopener noreferrer nofollow" className="rounded-xl border border-[#D0D5DD] px-4 py-2 text-xs font-bold text-[#344054]">구글에서 답지 바로 검색 <ExternalLink className="ml-1 inline h-3.5 w-3.5" /></a>
                <a href={"https://search.naver.com/search.naver?query=" + encodeURIComponent(book.title + " 답지")} target="_blank" rel="noopener noreferrer nofollow" className="rounded-xl border border-[#D0D5DD] px-4 py-2 text-xs font-bold text-[#344054]">네이버에서 답지 바로 검색 <ExternalLink className="ml-1 inline h-3.5 w-3.5" /></a>
              </div>
              <button
                onClick={() => setIsRequestModalOpen(true)}
                className="px-4 py-2 bg-[#3182F6] text-white font-bold text-xs rounded-2xl"
              >
                빠른 등록 요청
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookLinks.map(link => (
                <AnswerLinkCard key={link.id} link={link} onReport={() => { setReportTargetLink(link); setIsReportModalOpen(true); }} onOpen={() => handleAnswerLinkOpen(link)} />
              ))}
            </div>
          )}
        </section>


        <details className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <summary className="cursor-pointer list-none text-sm font-bold text-slate-700">교재 상세 정보 <span className="float-right text-slate-400">＋</span></summary>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
            {[
              ['저자', book.author], ['발행일', book.published_at ? new Date(book.published_at).toLocaleDateString('ko-KR') : null],
              ['페이지 수', book.page_count ? `${book.page_count.toLocaleString('ko-KR')}쪽` : null],
              ['정가', book.list_price ? `${book.list_price.toLocaleString('ko-KR')}원` : null], ['ISBN-13', book.isbn13], ['개정판', book.edition]
            ].filter((item): item is [string, string] => Boolean(item[1])).map(([label,value]) => <div key={label}><dt className="text-xs text-slate-400">{label}</dt><dd className="mt-1 break-all font-semibold text-slate-700">{value}</dd></div>)}
          </dl>
          {book.description && <p className="mt-4 whitespace-pre-line border-t border-slate-100 pt-4 text-sm leading-7 text-slate-600">{formatBookDescription(book.description)}</p>}
        </details>

        {detailImages.length > 0 && <section aria-labelledby="book-gallery-heading" className="mt-5 rounded-2xl border border-[#E5E8EB] bg-white p-5 sm:p-6 space-y-4">
          <div><h2 id="book-gallery-heading" className="text-base font-extrabold text-[#191F28]">교재 상세 이미지</h2><p className="mt-1 text-xs text-[#667085]">교재 구성과 내지·목차 이미지</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{detailImages.map((item,index) => <figure key={item.id} className="overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F9FAFB]">
            <img src={item.image_url} alt={item.alt_text || book.title + ' 상세 이미지 ' + (index+1)} loading="lazy" referrerPolicy="no-referrer" className="h-auto max-h-[720px] w-full object-contain" onError={event => { event.currentTarget.style.display='none'; }} />
            {item.caption && <figcaption className="px-3 py-2 text-xs text-[#667085]">{item.caption}</figcaption>}
          </figure>)}</div>
        </section>}

        <div className="grid grid-cols-1 gap-5">
          <article className="min-w-0">
            <section aria-labelledby="book-description-heading" className="rounded-2xl border border-[#E5E8EB] bg-white p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2"><span className="h-7 w-1 rounded-full bg-[#3182F6]" /><h2 id="book-description-heading" className="text-base font-extrabold text-[#191F28]">교재 소개</h2></div>
              {book.description?.trim() ? <p className="whitespace-pre-line text-sm leading-7 text-[#475467]">{formatBookDescription(book.description)}</p> : <p className="text-sm leading-7 text-[#98A2B3]">등록된 출판사 교재 소개가 없습니다. 확인되지 않은 설명은 임의로 표시하지 않습니다.</p>}
            </section>
            <section aria-labelledby="book-study-guide-heading" className="mt-5 rounded-2xl border border-[#E5E8EB] bg-white p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2"><span className="h-7 w-1 rounded-full bg-[#12B76A]" /><h2 id="book-study-guide-heading" className="text-base font-extrabold text-[#191F28]">학습 활용 팁</h2></div>
              <p className="text-sm leading-7 text-[#475467]">{getSubjectStudyGuide(book.subject)}</p>
              <p className="border-t border-[#F2F4F7] pt-3 text-xs leading-6 text-[#667085]">실제 단원 구성과 학습 목표는 교재 목차를 기준으로 확인하세요. 답지 이용 전에는 교재명과 판본, ISBN이 일치하는지 확인하는 것이 좋습니다.</p>
            </section>
          </article>
        </div>

        <div className="detail-sticky-cta">
          <button type="button" onClick={() => { const firstAvailable = bookLinks.find(link => link.health_status !== 'broken' && link.health_status !== 'invalid_pdf' && isHttpUrl(link.url)); if (firstAvailable) handleAnswerLinkOpen(firstAvailable); else if (bookLinks.length === 0) setIsRequestModalOpen(true); else document.getElementById('answer-links-heading')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="w-full rounded-full bg-[#1E6BFF] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#1E6BFF]/20 active:scale-[.98]">
            {bookLinks.some(link => link.health_status !== 'broken' && link.health_status !== 'invalid_pdf' && isHttpUrl(link.url)) ? '바로 답지 보러가기' : bookLinks.length === 0 ? '답지 등록 요청하기' : '답지 목록 확인하기'}
          </button>
        </div>
        {relatedBooks.length > 0 && <section className="space-y-3" aria-labelledby="related-books-heading">
          <h2 id="related-books-heading" className="text-base font-bold text-[#191F28]">관련 교재</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedBooks.map(relatedBook => <a
              key={relatedBook.id}
              href={`/books/${encodeURIComponent(relatedBook.id)}/`}
              onClick={event => { event.preventDefault(); navigateTo(`/books/${relatedBook.id}`, { id: relatedBook.id }); }}
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8EBEF] bg-white p-3 transition-colors hover:border-[#B9D8F3] hover:bg-[#FBFDFF]"
            >
              <BookCover size="sm" src={relatedBook.thumbnail_url} alt={relatedBook.title} publisher={relatedBook.publisher} grade={relatedBook.grade} subject={relatedBook.subject} className="related-book-cover h-[88px] w-[56px] shrink-0 object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[10px] font-semibold text-[#6B7684]">{[relatedBook.publisher, relatedBook.subject].filter(Boolean).join(' · ')}</span>
                <span className="mt-1 line-clamp-2 block text-[13px] font-extrabold leading-[1.4] text-[#191F28]">{relatedBook.title}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#1F8CE6]">답지 확인 <span aria-hidden="true">›</span></span>
              </span>
            </a>)}
          </div>
        </section>}
      </div>
    );
}

export function BookmarksPage() {
    const {bookmarks, setBookmarks, showToast, navigateTo, toggleBookmark} = useAppContext();
    const [bookmarkedBooks, setBookmarkedBooks] = useState<Book[]>([]);
    const [linkCounts, setLinkCounts] = useState<Record<string, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
      let active = true;
      const loadBookmarks = async () => {
        if (bookmarks.length === 0) {
          setBookmarkedBooks([]);
          setLinkCounts({});
          setIsLoading(false);
          return;
        }
        setIsLoading(true);
        setLoadError('');
        try {
          const [{ getBooksByIds }, { getAnswerLinksByBookId }] = await Promise.all([
            import('../../lib/supabase/books'),
            import('../../lib/supabase/answerLinks')
          ]);
          const books = await getBooksByIds(bookmarks);
          const counts = await Promise.all(books.map(async book => [book.id, (await getAnswerLinksByBookId(book.id)).length] as const));
          if (active) {
            setBookmarkedBooks(books.filter(book => !isPlaceholderBook(book)));
            setLinkCounts(Object.fromEntries(counts));
          }
        } catch (error) {
          if (active) setLoadError(error instanceof Error ? error.message : '저장한 교재를 불러오지 못했습니다.');
        } finally {
          if (active) setIsLoading(false);
        }
      };
      void loadBookmarks();
      return () => { active = false; };
    }, [bookmarks]);

    return (
      <div className="max-w-[1100px] mx-auto px-5 py-8 space-y-6">
        <div className="border-b border-[#F2F4F6] pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#191F28] flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-[#3182F6] fill-[#3182F6]" /> 저장한 교재
            </h1>
            <p className="text-xs text-[#8B95A1] mt-1 font-medium">저장한 교재 {bookmarkedBooks.length}개</p>
          </div>
          {bookmarkedBooks.length > 0 && (
            <button onClick={() => { setBookmarks([]); showToast('저장한 교재를 모두 삭제했습니다.', 'info'); }}
              className="text-xs font-bold text-[#F04438] hover:underline">전체 비우기</button>
          )}
        </div>
        {isLoading ? (
          <div role="status" className="bg-white rounded-3xl border border-[#E5E8EB] p-12 text-center text-sm text-[#667085]">저장한 교재 정보를 불러오고 있습니다.</div>
        ) : loadError ? (
          <div role="alert" className="bg-white rounded-3xl border border-[#E5E8EB] p-12 text-center text-sm text-[#667085]">{loadError}</div>
        ) : bookmarkedBooks.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5E8EB] p-12 text-center space-y-4 shadow-sm">
            <Bookmark className="w-12 h-12 text-[#ADB5BD] mx-auto" />
            <div className="space-y-1"><h3 className="text-base font-bold text-[#191F28]">저장한 교재가 없습니다</h3><p className="text-xs text-[#8B95A1]">교재 카드의 저장 버튼을 눌러 추가할 수 있습니다.</p></div>
            <button onClick={() => navigateTo('/search')} className="px-5 py-2.5 bg-[#3182F6] text-white font-bold text-xs rounded-2xl shadow-md">교재 탐색하러 가기</button>
          </div>
        ) : (
          <div className="book-grid grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {bookmarkedBooks.map(book => (
              <BookCard key={book.id} book={book} linksCount={linkCounts[book.id] ?? 0} isBookmarked={true} onOpen={() => navigateTo(`/books/${book.id}`, { id: book.id })} onToggleBookmark={event => toggleBookmark(book.id, event)} />
            ))}
          </div>
        )}
      </div>
    );
}

export function RedirectPage() {
    const {books, routeParams, navigateTo, refreshCatalog} = useAppContext();
    const linkId = routeParams.id;
    const [link, setLink] = useState<AnswerLink | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
      let active = true;
      setIsLoading(true);
      setLoadError('');
      const loadLink = async () => {
        try {
          if (!import.meta.env.NEXT_PUBLIC_SUPABASE_URL || !import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) throw new Error('Supabase 환경 변수를 확인해 주세요.');
          const { getAnswerLinkById } = await import('../../lib/supabase/answerLinks');
          const result = await getAnswerLinkById(linkId);
          if (active) setLink(result);
        } catch (error) {
          if (active) setLoadError(error instanceof Error ? error.message : '답지 링크를 불러오지 못했습니다.');
        } finally {
          if (active) setIsLoading(false);
        }
      };
      void loadLink();
      return () => { active = false; };
    }, [linkId]);

    if (isLoading) {
      return <div role="status" className="max-w-md mx-auto py-20 text-center text-sm text-[#667085]">답지 링크를 불러오고 있습니다.</div>;
    }

    if (!link || loadError) {
      return (
        <div className="max-w-md mx-auto py-20 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[#F04438] mx-auto" />
          <h2 className="text-lg font-bold text-[#191F28]">유효하지 않은 답지 링크</h2>
          <p className="break-words text-xs text-[#8B95A1]">{loadError || '요청하신 링크가 삭제되었거나 공개되지 않았습니다.'}</p>
          <button
            onClick={() => navigateTo('/')}
            className="px-5 py-2.5 bg-[#3182F6] text-white font-bold text-xs rounded-2xl"
          >
            메인 페이지로
          </button>
        </div>
      );
    }

    const isSafeUrl = (() => { try { return ['http:', 'https:'].includes(new URL(link.url).protocol); } catch { return false; } })();

    return (
      <div className="max-w-md mx-auto px-5 py-16 text-center space-y-6">
        <div className="bg-white rounded-3xl border border-[#E5E8EB] p-8 space-y-6 shadow-xl">
          <div className="w-14 h-14 bg-[#E8F3FF] text-[#3182F6] rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <ExternalLink className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <span className="text-xs text-[#8B95A1] font-bold">답지 링크 이동</span>
            <h1 className="text-lg font-bold text-[#191F28]">{link.title}</h1>
            <p className="text-xs text-[#6B7684]">
              제공처: {link.source_name || '출처 미등록'}
            </p>
          </div>

          {!isSafeUrl ? (
            <div className="bg-[#FFEEEC] border border-[#F04438]/20 text-[#F04438] p-3.5 rounded-2xl text-xs font-bold">
              보안상 이유로 이동이 차단된 비정상 웹 주소입니다.
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <div className="p-3 bg-[#F9FAFB] rounded-2xl text-[11px] text-[#6B7684] font-mono break-all border border-[#E5E8EB]">
                {link.url}
              </div>

              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="w-full block py-3.5 bg-[#3182F6] hover:bg-[#1B64DA] text-white font-bold rounded-2xl text-sm transition-all shadow-md shadow-[#3182F6]/20"
                onClick={() => {
                  void import('../../lib/supabase/answerLinks')
                    .then(({ recordAnswerLinkClick }) => recordAnswerLinkClick(link.id, crypto.randomUUID()))
                    .then(() => refreshCatalog())
                    .catch(() => undefined);
                }}
              >
                새 창으로 답지 열기
              </a>

              <button
                onClick={async () => {
                  let book = books.find((item: Book) => item.id === link.book_id);
                  if (!book) {
                    const { getBookById } = await import('../../lib/supabase/books');
                    book = await getBookById(link.book_id) ?? undefined;
                  }
                  if (book) navigateTo(`/books/${book.id}`, { id: book.id });
                  else navigateTo('/search');
                }}
                className="text-xs text-[#8B95A1] font-bold hover:text-[#191F28]"
              >
                교재 상세 페이지로 돌아가기
              </button>
            </div>
          )}
        </div>
      </div>
    );
}
