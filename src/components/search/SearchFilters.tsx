import { useEffect, useMemo, useState } from 'react';
import { Filter, X } from 'lucide-react';
import type { Book } from '../../types/book';

type SearchFiltersProps = {
  publisherBooks: Book[]; subjectBooks: Book[]; gradeBooks: Book[]; semesterBooks: Book[];
  dataStatus: 'loading' | 'error' | 'success';
  searchQuery: string; setSearchQuery: (value: string) => void;
  publisherFilter: string; setPublisherFilter: (value: string) => void;
  subjectFilter: string; setSubjectFilter: (value: string) => void;
  gradeFilter: string; setGradeFilter: (value: string) => void;
  semesterFilter: string; setSemesterFilter: (value: string) => void;
  onReset: () => void;
};

type Facet = { options: string[]; counts: Map<string, number> };
const SCHOOL_GROUPS = ['초등', '중등', '고등', '기타'] as const;
type SchoolGroup = typeof SCHOOL_GROUPS[number];

function buildFacet(books: Book[], select: (book: Book) => string | null | undefined): Facet {
  const counts = new Map<string, number>();
  for (const book of books) {
    const value = select(book)?.trim();
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return { options: ['전체', ...Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, 'ko'))], counts };
}

function getSchoolGroup(grade: string): SchoolGroup {
  if (/초등|초[1-6]|초등학교/.test(grade)) return '초등';
  if (/중등|중[1-3]|중학교/.test(grade)) return '중등';
  if (/고등|고[1-3]|고등학교/.test(grade)) return '고등';
  return '기타';
}

export function SearchFilters({
  publisherBooks, subjectBooks, gradeBooks, semesterBooks, dataStatus,
  searchQuery, setSearchQuery, publisherFilter, setPublisherFilter,
  subjectFilter, setSubjectFilter, gradeFilter, setGradeFilter,
  semesterFilter, setSemesterFilter, onReset
}: SearchFiltersProps) {
  const [activeSchoolGroup, setActiveSchoolGroup] = useState<SchoolGroup>('초등');
  const facets = useMemo(() => ({
    publishers: buildFacet(publisherBooks, book => book.publisher),
    subjects: buildFacet(subjectBooks, book => book.subject),
    grades: buildFacet(gradeBooks, book => book.grade),
    semesters: buildFacet(semesterBooks, book => book.semester)
  }), [publisherBooks, subjectBooks, gradeBooks, semesterBooks]);
  const countFor = (value: string, facet: Facet, total: number) =>
    dataStatus === 'success' ? String(value === '전체' ? total : facet.counts.get(value) ?? 0) : '—';
  const { publishers, subjects, grades, semesters } = facets;
  const groupedGrades = useMemo(() => {
    const groups = new Map<SchoolGroup, string[]>();
    for (const group of SCHOOL_GROUPS) groups.set(group, []);
    for (const grade of grades.options.filter(value => value !== '전체')) {
      groups.get(getSchoolGroup(grade))?.push(grade);
    }
    return groups;
  }, [grades.options]);
  const activeGrades = groupedGrades.get(activeSchoolGroup) ?? [];
  useEffect(() => {
    if (gradeFilter !== '전체') setActiveSchoolGroup(getSchoolGroup(gradeFilter));
  }, [gradeFilter]);

  return (
    <aside className="mobile-filter-panel h-fit space-y-5 rounded-3xl border border-[#E5E8EB] bg-white p-5 shadow-sm" aria-label="교재 검색 필터">
      <div className="mobile-filter-heading flex items-center justify-between border-b border-[#F2F4F6] pb-3">
        <span className="flex items-center gap-1.5 text-sm font-bold text-[#191F28]"><Filter className="h-4 w-4 text-[#3182F6]" />상세 필터</span>
        <button type="button" onClick={onReset} className="text-xs font-bold text-[#8B95A1] hover:text-[#191F28]">초기화</button>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="catalog-filter-query" className="text-xs font-bold text-[#333D4B]">검색어</label>
        <div className="relative">
          <input id="catalog-filter-query" type="search" value={searchQuery} maxLength={120} onChange={event => setSearchQuery(event.target.value)} placeholder="교재명, 출판사, 과목, ISBN 입력" className="w-full rounded-2xl border border-[#E5E8EB] bg-[#F9FAFB] px-3.5 py-2.5 pr-9 text-xs text-[#191F28] outline-none transition-all placeholder:text-[#ADB5BD] focus:border-[#3182F6] focus:bg-white" />
          {searchQuery && <button type="button" aria-label="검색어 지우기" onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-[#8B95A1]"><X className="h-3.5 w-3.5" /></button>}
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="catalog-publisher" className="text-xs font-bold text-[#333D4B]">출판사 ({publishers.options.length - 1})</label>
        <select id="catalog-publisher" value={publisherFilter} onChange={event => setPublisherFilter(event.target.value)} className="w-full rounded-2xl border border-[#E5E8EB] bg-[#F9FAFB] px-3.5 py-2.5 text-xs font-semibold text-[#191F28] outline-none focus:border-[#3182F6]">
          {publishers.options.map(value => <option key={value} value={value}>{value} ({countFor(value, publishers, publisherBooks.length)})</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#333D4B]">과목 ({subjects.options.length - 1})</p>
        <div className="flex flex-wrap gap-1">
          {subjects.options.map(value => <button type="button" key={value} onClick={() => setSubjectFilter(value)} aria-pressed={subjectFilter === value} className={`rounded-xl px-2.5 py-1 text-xs font-semibold transition-all ${subjectFilter === value ? 'bg-[#3182F6] text-white shadow-sm' : 'bg-[#F2F4F6] text-[#4E5968] hover:bg-[#E5E8EB]'}`}>{value} ({countFor(value, subjects, subjectBooks.length)})</button>)}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#333D4B]">학년 ({grades.options.length - 1})</p>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F2F4F6] p-1" role="group" aria-label="학교급 선택">
          {SCHOOL_GROUPS.map(group => <button key={group} type="button" onClick={() => setActiveSchoolGroup(group)} aria-pressed={activeSchoolGroup === group} className={`rounded-lg py-2 text-[11px] font-bold transition-colors ${activeSchoolGroup === group ? 'bg-white text-[#1B64DA] shadow-sm' : 'text-[#667085]'}`}>{group}</button>)}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label={`${activeSchoolGroup} 세부 학년`}>
          {activeSchoolGroup !== '초등' && <button type="button" onClick={() => setGradeFilter('전체')} aria-pressed={gradeFilter === '전체'} className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold ${gradeFilter === '전체' ? 'bg-[#191F28] text-white' : 'bg-[#F2F4F6] text-[#4E5968]'}`}>전체 ({countFor('전체', grades, gradeBooks.length)})</button>}
          {activeGrades.length === 0 ? <p className="py-2 text-xs text-[#98A2B3]">해당 분류의 교재가 없습니다.</p> : activeGrades.map(value => <button key={value} type="button" onClick={() => setGradeFilter(value)} aria-pressed={gradeFilter === value} className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${gradeFilter === value ? 'bg-[#191F28] text-white' : 'bg-[#F2F4F6] text-[#4E5968] hover:bg-[#E5E8EB]'}`}>{value} ({countFor(value, grades, gradeBooks.length)})</button>)}
        </div>
        {gradeFilter !== '전체' && <button type="button" onClick={() => setGradeFilter('전체')} className="text-[11px] font-semibold text-[#3182F6]">학년 필터 해제: {gradeFilter}</button>}
      </div>
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-[#333D4B]">학기 ({semesters.options.length - 1})</p>
        <div className="grid grid-cols-2 gap-1">
          {semesters.options.map(value => <button type="button" key={value} onClick={() => setSemesterFilter(value)} aria-pressed={semesterFilter === value} className={`rounded-xl py-1.5 text-xs font-semibold transition-all ${semesterFilter === value ? 'bg-[#191F28] text-white' : 'bg-[#F2F4F6] text-[#4E5968] hover:bg-[#E5E8EB]'}`}>{value} ({countFor(value, semesters, semesterBooks.length)})</button>)}
        </div>
      </div>
    </aside>
  );
}
