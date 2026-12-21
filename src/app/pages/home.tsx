import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, BookmarkCheck, BookOpen, ChevronRight, Search, RotateCw, X } from 'lucide-react';
import type { Book } from '../../types/book';
import { useAppContext } from '../../state/useAppContext';
import { isPlaceholderBook } from '../../lib/catalog';
import { BookCover } from '../../components/books/BookThumbnail';

type LinkCount = { book_id: string; link_count: number; click_count: number };
type DebugStatus = 'normal' | 'loading' | 'error';
type SampleBook = Book & { sample: true };
const GRADE_TABS = ['전체', '중1', '중2', '중3', '고1', '고2', '고3·N수'];
const SUBJECT_TABS = ['전체', '수학', '영어', '국어', '과학', '사회'];
const POPULAR = ['쎈수학', '마더텅', '자이스토리', '오투과학', '완자'];
const PUBLISHERS = ['좋은책신사고', '미래엔', '비상교육', '천재교육', 'EBS', '마더텅', '능률'];
const SAMPLE_BOOKS: SampleBook[] = [
  { id:'sample-1', title:'쎈 중등 수학 3-1', publisher:'좋은책신사고', subject:'수학', grade:'중3', semester:'1학기', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-2', title:'자이스토리 영어 독해 기본', publisher:'수경출판사', subject:'영어', grade:'고1', semester:'공통', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-3', title:'오투 중등 과학 2-1', publisher:'비상교육', subject:'과학', grade:'중2', semester:'1학기', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-4', title:'마더텅 전국연합 학력평가 기출 모의고사', publisher:'마더텅', subject:'영어', grade:'고2', semester:'수능·모의고사', edition:'빠른답지 포함', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-5', title:'개념+유형 라이트 중등 수학 1-2', publisher:'비상교육', subject:'수학', grade:'중1', semester:'2학기', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-6', title:'완자 고등 통합과학', publisher:'비상교육', subject:'과학', grade:'고1', semester:'공통', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-7', title:'올리드 중등 국어 2-1', publisher:'미래엔', subject:'국어', grade:'중2', semester:'1학기', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-8', title:'수능특강 영어', publisher:'EBS', subject:'영어', grade:'고3·N수', semester:'수능', edition:'빠른답지 포함', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-9', title:'해법수학 중등 1-1', publisher:'천재교육', subject:'수학', grade:'중1', semester:'1학기', edition:'2026 개정', thumbnail_url:null, created_at:'2026-01-01', sample:true },
  { id:'sample-10', title:'능률 VOCA 어원편', publisher:'능률', subject:'영어', grade:'고1', semester:'공통', edition:'빠른답지 포함', thumbnail_url:null, created_at:'2026-01-01', sample:true }
];
const COVER_TONES = [
  ['#172554','#DBEAFE'],['#7F1D1D','#FEE2E2'],['#14532D','#DCFCE7'],['#312E81','#E0E7FF'],['#78350F','#FEF3C7'],
  ['#164E63','#CFFAFE'],['#831843','#FCE7F3'],['#3F3F46','#E4E4E7'],['#365314','#ECFCCB'],['#1E3A8A','#DBEAFE']
];
function normalize(value: string) { return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[\s·ㆍ_\-–—()[\]{}:：,.]+/g, ''); }
function matchesGrade(book: Book, filter: string) {
  if (filter === '전체') return true;
  const raw = [book.grade, book.semester, book.title].join(' ').normalize('NFKC').toLocaleLowerCase('ko-KR');
  const value = normalize(raw);
  const schoolMatch = raw.match(/(초등(?:학교)?|초|중학(?:교)?|중등|중|고등(?:학교)?|고등|고)\\s*([1-6])\\s*학년?/);
  const map: Record<string,string[]> = { '중1':['중1','중학교1','중등1'], '중2':['중2','중학교2','중등2'], '중3':['중3','중학교3','중등3'], '고1':['고1','고등학교1','고등1'], '고2':['고2','고등학교2','고등2'], '고3·N수':['고3','고등학교3','n수','수능','모의고사'] };
  if (filter.startsWith('중') || filter.startsWith('고')) {
    const level = filter.slice(1, 2);
    const school = filter.startsWith('중') ? /중학|중등|중[1-3]/ : /고등|고[1-3]/;
    if (school.test(raw) && schoolMatch?.[2] === level) return true;
  }
  return (map[filter] ?? []).some(token => value.includes(normalize(token)));
}
function matchesSubject(book: Book, filter: string) {
  if (filter === '전체') return true;
  const value = normalize(book.subject || '');
  const synonyms: Record<string,string[]> = { 수학:['수학','math'], 영어:['영어','english'], 국어:['국어','korean'], 과학:['과학','물리','화학','생명','지구과학'], 사회:['사회','역사','한국사','지리','윤리','경제'] };
  return (synonyms[filter] ?? [filter]).some(token => value.includes(normalize(token)));
}
function Cover({ book }: { book: Book; index: number }) {
  return <div className="library-cover-frame">
    <BookCover src={book.thumbnail_url} alt={book.title} publisher={book.publisher} grade={book.grade} subject={book.subject} size="md" className="h-full w-full rounded-none object-cover" />
  </div>;
}
function BookTile({ book, index, linkCount, saved, onOpen, onToggle }: { book: Book; index: number; linkCount: number; saved: boolean; onOpen: () => void; onToggle: () => void }) {
  const isSample = book.id.startsWith('sample-');
  return <article className="library-book-tile">
    <div className="library-book-art">
      <Cover book={book} index={index}/>
      <div className="library-cover-badges"><span>{book.edition?.includes('빠른') ? '빠른답지 포함' : '2026 개정'}</span>{isSample && <span>예시</span>}</div>
      {!isSample && <button type="button" className="library-save" aria-label={saved ? '보관함에서 제거' : '보관함에 저장'} aria-pressed={saved} onClick={onToggle}>{saved ? <BookmarkCheck/> : <Bookmark/>}</button>}
      <button type="button" className="library-cover-action" onClick={onOpen}>{isSample ? '교재 검색하기' : linkCount > 0 ? '답지 링크 확인' : '교재 상세 보기'} <ArrowUpRight/></button>
    </div>
    <div className="library-book-copy">
      <p>{book.publisher || '출판사 정보 없음'}</p>
      <h3>{book.title}</h3>
      <div><span>{book.grade || '학년 정보 없음'}</span><span>{book.subject || '과목 미등록'}</span></div>
    </div>
  </article>;
}
export function HomePage() {
  const { bookmarks = [], searchQuery = '', setSearchQuery, setPublisherFilter, navigateTo, toggleBookmark } = useAppContext();
  const [books, setBooks] = useState<Book[]>([]);
  const [counts, setCounts] = useState<LinkCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [grade, setGrade] = useState('전체');
  const [subject, setSubject] = useState('전체');
  const [query, setQuery] = useState(searchQuery);
  const [debugStatus, setDebugStatus] = useState<DebugStatus>('normal');

  useEffect(() => { setQuery(searchQuery); }, [searchQuery]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true); setLoadError('');
      try {
        const [{ getBooksPage, getBooksByIds }, { getPublicAnswerLinkCounts }] = await Promise.all([
          import('../../lib/supabase/books'), import('../../lib/supabase/answerLinks')
        ]);
        const [pageResult, countResult] = await Promise.allSettled([getBooksPage(0, 40), getPublicAnswerLinkCounts()]);
        if (pageResult.status === 'rejected') throw pageResult.reason;
        const page = pageResult.value.filter(book => !isPlaceholderBook(book));
        const answerCounts = countResult.status === 'fulfilled' ? countResult.value : [];
        let linkedBooks: Book[] = [];
        if (answerCounts.some(item => item.link_count > 0)) {
          const ids = answerCounts.filter(item => item.link_count > 0).map(item => item.book_id);
          const linkedResult = await Promise.allSettled([getBooksByIds(ids)]);
          if (linkedResult[0].status === 'fulfilled') linkedBooks = linkedResult[0].value.filter(book => !isPlaceholderBook(book));
        }
        const linkedIds = new Set(linkedBooks.map(book => book.id));
        const ranked = [
          ...linkedBooks.sort((a,b) => (answerCounts.find(item => item.book_id === b.id)?.link_count ?? 0) - (answerCounts.find(item => item.book_id === a.id)?.link_count ?? 0)),
          ...page.filter(book => !linkedIds.has(book.id))
        ].slice(0,20);
        if (active) { setBooks(ranked); setCounts(answerCounts); }
      } catch (error) {
        if (active) { setBooks([]); setCounts([]); setLoadError(error instanceof Error ? error.message : '교재 정보를 불러오지 못했습니다.'); }
      } finally { if (active) setIsLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [reloadKey]);

  const status = debugStatus === 'normal' ? (isLoading ? 'loading' : loadError ? 'error' : 'success') : debugStatus;
  const sourceBooks = books.length ? books : (!loadError && !isLoading ? SAMPLE_BOOKS : []);
  const visibleBooks = useMemo(() => {
    const q = normalize(query.trim());
    return sourceBooks.filter(book => {
      const searchable = normalize([book.title,book.publisher,book.subject,book.grade,book.isbn13 ?? ''].join(' '));
      return (!q || searchable.includes(q)) && matchesGrade(book,grade) && matchesSubject(book,subject);
    });
  }, [sourceBooks,query,grade,subject]);

  const handleSearch = () => { setSearchQuery(query.trim()); navigateTo('/search'); };
  const choosePublisher = (publisher: string) => { setPublisherFilter(publisher); navigateTo('/search'); };
  const countsByBook = new Map(counts.map(item => [item.book_id,item.link_count]));

  return <main className="study-library-page">
    <section className="library-hero">
      <div className="library-hero-heading">
        <p className="library-kicker">STUDY LIBRARY <span/> 초·중·고 교재 검색</p>
        <h1>찾으시는 문제집, 3초 만에<br className="mobile-break"/> 바로 연결해 드려요.</h1>
      </div>
      <form className="library-search" onSubmit={event => { event.preventDefault(); handleSearch(); }}>
        <Search aria-hidden="true"/>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="교재명, 출판사, 또는 ISBN을 입력하세요 (예: 쎈 고등수학 상)" aria-label="교재명, 출판사 또는 ISBN 검색"/>
        {query && <button type="button" aria-label="검색어 지우기" onClick={() => { setQuery(''); setSearchQuery(''); }}><X/></button>}
        <button type="submit">검색</button>
      </form>
      <div className="library-popular"><span>인기 검색</span>{POPULAR.map(tag => <button key={tag} type="button" onClick={() => { setQuery(tag); setSearchQuery(tag); navigateTo('/search'); }}>#{tag}</button>)}</div>
    </section>

    <section className="library-filter-section" aria-label="교재 빠른 필터">
      <div className="library-filter-row"><strong>학년</strong><div role="group" aria-label="학년 선택">{GRADE_TABS.map(tab => <button type="button" key={tab} className={grade===tab?'active':''} aria-pressed={grade===tab} onClick={() => setGrade(tab)}>{tab}</button>)}</div></div>
      <div className="library-filter-row"><strong>과목</strong><div role="group" aria-label="과목 선택">{SUBJECT_TABS.map(tab => <button type="button" key={tab} className={subject===tab?'active':''} aria-pressed={subject===tab} onClick={() => setSubject(tab)}>{tab}</button>)}</div></div>
    </section>

    <section className="library-publishers">
      <div className="library-section-heading"><div><h2>출판사 바로가기</h2><p>출판사별 교재를 빠르게 찾아보세요.</p></div><button type="button" onClick={() => navigateTo('/search')}>전체 보기 <ChevronRight/></button></div>
      <div className="library-publisher-list">{PUBLISHERS.map(name => { const hints: Record<string,string> = {'좋은책신사고':'쎈 · 우공비','미래엔':'올리드 · 자습서','비상교육':'오투 · 완자','천재교육':'체크체크 · 해법','EBS':'수능특강 · 수능완성','마더텅':'기출문제집 · 모의고사','능률':'리딩튜터 · VOCA'}; return <button type="button" key={name} onClick={() => choosePublisher(name)}><span><strong>{name}</strong><small>{hints[name]}</small></span><ArrowUpRight/></button>; })}</div>
    </section>

    <section className="library-catalog">
      <div className="library-section-heading"><div><h2>교재 둘러보기</h2><p>{status === 'loading' ? '교재 정보를 불러오고 있습니다.' : status === 'error' ? '교재 목록을 불러오지 못했습니다.' : <>검색 조건에 맞는 교재 <strong>{visibleBooks.length.toLocaleString('ko-KR')}</strong>권</>}</p></div><button type="button" onClick={() => navigateTo('/search')}>전체 교재 <ChevronRight/></button></div>
      {status === 'loading' ? <div className="library-state" role="status"><span className="library-spinner"/><p>교재 정보를 불러오고 있습니다.</p></div> :
       status === 'error' ? <div className="library-state" role="alert"><BookOpen/><h3>교재 목록을 불러오지 못했습니다.</h3><button type="button" onClick={() => { setDebugStatus('normal'); setReloadKey(key => key+1); }}><RotateCw/> 다시 불러오기</button></div> :
       visibleBooks.length === 0 ? <div className="library-state"><Search/><h3>조건에 맞는 교재가 없습니다.</h3><p>검색어나 필터를 변경해 보세요.</p><button type="button" onClick={() => { setQuery(''); setGrade('전체'); setSubject('전체'); }}>필터 초기화</button></div> :
       <div className="library-book-grid">{visibleBooks.slice(0,10).map((book,index) => <BookTile key={book.id} book={book} index={index} linkCount={countsByBook.get(book.id) ?? 0} saved={bookmarks.includes(book.id)} onOpen={() => book.id.startsWith('sample-') ? (setSearchQuery(book.title),navigateTo('/search')) : navigateTo(`/books/${book.id}`,{id:book.id})} onToggle={() => toggleBookmark(book.id,{stopPropagation:()=>{}} as any)}/>)}</div>}
    </section>

    {import.meta.env.DEV && <div className="library-debug" aria-label="상태 테스트"><span>상태 테스트</span>{([{value:'normal',label:'정상'},{value:'loading',label:'로딩중'},{value:'error',label:'에러'}] as const).map(item => <button key={item.value} type="button" className={debugStatus===item.value?'active':''} onClick={() => setDebugStatus(item.value)}>{item.label}</button>)}</div>
  </main>;
}
