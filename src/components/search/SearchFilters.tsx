import { useEffect, useMemo, useState } from 'react';
import { Filter, X, RotateCcw, Check } from 'lucide-react';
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
const SCHOOL_GROUPS = ['초등','중등','고등','기타'] as const;
type SchoolGroup = typeof SCHOOL_GROUPS[number];
function buildFacet(books: Book[], select: (book: Book) => string | null | undefined): Facet {
  const counts = new Map<string,number>();
  books.forEach(book=>{const value=select(book)?.trim();if(value)counts.set(value,(counts.get(value)??0)+1);});
  return {options:['전체',...Array.from(counts.keys()).sort((a,b)=>a.localeCompare(b,'ko'))],counts};
}
function getSchoolGroup(grade:string):SchoolGroup {
  if(/초등|초[1-6]|초등학교/.test(grade))return '초등';
  if(/중등|중[1-3]|중학교/.test(grade))return '중등';
  if(/고등|고[1-3]|고등학교/.test(grade))return '고등';
  return '기타';
}

export function SearchFilters(props:SearchFiltersProps) {
  const {publisherBooks,subjectBooks,gradeBooks,semesterBooks,dataStatus,searchQuery,setSearchQuery,publisherFilter,setPublisherFilter,subjectFilter,setSubjectFilter,gradeFilter,setGradeFilter,semesterFilter,setSemesterFilter,onReset}=props;
  const [activeSchoolGroup,setActiveSchoolGroup]=useState<SchoolGroup>('초등');
  const [isOpen,setIsOpen]=useState(false);
  const facets=useMemo(()=>({publishers:buildFacet(publisherBooks,b=>b.publisher),subjects:buildFacet(subjectBooks,b=>b.subject),grades:buildFacet(gradeBooks,b=>b.grade),semesters:buildFacet(semesterBooks,b=>b.semester)}),[publisherBooks,subjectBooks,gradeBooks,semesterBooks]);
  const {publishers,subjects,grades,semesters}=facets;
  const groupedGrades=useMemo(()=>{const groups=new Map<SchoolGroup,string[]>();SCHOOL_GROUPS.forEach(g=>groups.set(g,[]));grades.options.filter(v=>v!=='전체').forEach(g=>groups.get(getSchoolGroup(g))?.push(g));return groups;},[grades.options]);
  const activeGrades=groupedGrades.get(activeSchoolGroup)??[];
  useEffect(()=>{if(gradeFilter!=='전체')setActiveSchoolGroup(getSchoolGroup(gradeFilter));},[gradeFilter]);
  useEffect(()=>{if(!isOpen)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setIsOpen(false);};window.addEventListener('keydown',onKey);return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',onKey);};},[isOpen]);
  const count=(value:string,facet:Facet,total:number)=>dataStatus==='success'?String(value==='전체'?total:facet.counts.get(value)??0):'—';
  const chip=(value:string,selected:boolean,onClick:()=>void)=><button key={value} type="button" onClick={onClick} aria-pressed={selected} className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors ${selected?'bg-[#1E6BFF] text-white':'bg-[#F2F4F6] text-[#4E5968] hover:bg-[#EBF3FE]'}`}>{value}</button>;
  const content=<>
    <div className="flex items-center justify-between border-b border-[#F2F4F6] pb-3"><span className="flex items-center gap-2 text-sm font-extrabold"><Filter className="h-4 w-4 text-[#1E6BFF]"/>상세 필터</span><button type="button" onClick={onReset} className="flex items-center gap-1 text-xs font-bold text-[#8B95A1]"><RotateCcw className="h-3.5 w-3.5"/>초기화</button></div>
    <div className="space-y-2"><label htmlFor="catalog-filter-query" className="text-xs font-bold text-[#4E5968]">검색어</label><div className="relative"><input id="catalog-filter-query" type="search" value={searchQuery} maxLength={120} onChange={e=>setSearchQuery(e.target.value)} placeholder="교재명, 출판사, 과목, ISBN" className="w-full rounded-xl border-0 bg-[#F8F9FA] px-3.5 py-3 pr-9 text-sm outline-none focus:ring-2 focus:ring-[#1E6BFF]/20"/>{searchQuery&&<button type="button" aria-label="검색어 지우기" onClick={()=>setSearchQuery('')} className="absolute right-3 top-3 text-[#8B95A1]"><X className="h-4 w-4"/></button>}</div></div>
    <div className="space-y-2"><label htmlFor="catalog-publisher" className="text-xs font-bold text-[#4E5968]">출판사</label><select id="catalog-publisher" value={publisherFilter} onChange={e=>setPublisherFilter(e.target.value)} className="w-full rounded-xl border-0 bg-[#F8F9FA] px-3.5 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#1E6BFF]/20">{publishers.options.map(v=><option key={v} value={v}>{v} ({count(v,publishers,publisherBooks.length)})</option>)}</select></div>
    <div className="space-y-2"><p className="text-xs font-bold text-[#4E5968]">과목</p><div className="flex flex-wrap gap-2">{subjects.options.map(v=>chip(v,subjectFilter===v,()=>setSubjectFilter(v)))}</div></div>
    <div className="space-y-3"><p className="text-xs font-bold text-[#4E5968]">학년</p><div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F2F4F6] p-1" role="group" aria-label="학교급 선택">{SCHOOL_GROUPS.map(g=><button key={g} type="button" onClick={()=>setActiveSchoolGroup(g)} aria-pressed={activeSchoolGroup===g} className={`rounded-lg py-2 text-[11px] font-bold ${activeSchoolGroup===g?'bg-white text-[#1E6BFF] shadow-sm':'text-[#6B7684]'}`}>{g}</button>)}</div><div className="flex flex-wrap gap-2" aria-label={`${activeSchoolGroup} 세부 학년`}>{activeSchoolGroup!=='초등'&&chip(`전체 (${count('전체',grades,gradeBooks.length)})`,gradeFilter==='전체',()=>setGradeFilter('전체'))}{activeGrades.length===0?<p className="py-2 text-xs text-[#98A2B3]">해당 분류의 교재가 없습니다.</p>:activeGrades.map(v=>chip(`${v} (${count(v,grades,gradeBooks.length)})`,gradeFilter===v,()=>setGradeFilter(v)))}</div>{gradeFilter!=='전체'&&<button type="button" onClick={()=>setGradeFilter('전체')} className="text-[11px] font-semibold text-[#1E6BFF]">학년 필터 해제: {gradeFilter}</button>}</div>
    <div className="space-y-2"><p className="text-xs font-bold text-[#4E5968]">학기</p><div className="flex flex-wrap gap-2">{semesters.options.map(v=>chip(v,semesterFilter===v,()=>setSemesterFilter(v)))}</div></div>
  </>;
  return <>
    <div className="mobile-filter-trigger" aria-label="빠른 필터">
      <button type="button" onClick={()=>setIsOpen(true)} className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#1E6BFF] px-4 py-0 text-xs font-bold text-white"><Filter className="h-3.5 w-3.5"/>필터</button>
      <input type="search" aria-label="교재 검색" value={searchQuery} maxLength={120} onChange={e=>setSearchQuery(e.target.value)} placeholder="교재명 검색" className="h-10 w-36 shrink-0 rounded-full bg-[#F2F4F6] px-4 py-0 text-xs font-medium outline-none focus:ring-2 focus:ring-[#1E6BFF]/20"/>
      {[[gradeFilter,'학년'],[subjectFilter,'과목'],[publisherFilter,'출판사']].map(([v,label])=><button key={label} type="button" onClick={()=>setIsOpen(true)} className="h-10 shrink-0 rounded-full bg-[#F2F4F6] px-4 py-0 text-xs font-semibold text-[#4E5968]">{v==='전체'?label:v}</button>)}
    </div>
    <aside className="mobile-filter-panel h-fit space-y-5 rounded-2xl bg-white p-5 shadow-[0_2px_16px_rgba(25,31,40,.05)]" aria-label="교재 검색 필터">{content}</aside>
    {isOpen&&<div className="mobile-filter-backdrop" onClick={()=>setIsOpen(false)}><section role="dialog" aria-modal="true" aria-label="교재 필터" className="mobile-filter-sheet space-y-5" onClick={e=>e.stopPropagation()}><div className="mx-auto mb-1 h-1 w-10 rounded-full bg-[#D5D9DE]"/>{content}<button type="button" onClick={()=>setIsOpen(false)} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1E6BFF] py-3.5 text-sm font-bold text-white"><Check className="h-4 w-4"/>필터 적용</button></section></div>}
  </>;
}
