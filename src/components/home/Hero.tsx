import { SearchBar } from './SearchBar';
import { PopularSearches } from './PopularSearches';

type HeroProps = { query: string; onQueryChange: (value: string) => void; onSearch: () => void; suggestions: string[] };

export function Hero({ query, onQueryChange, onSearch, suggestions }: HeroProps) {
  return (
    <section className="home-hero mx-auto w-full max-w-[820px] text-center">
      <div className="hero-eyebrow mb-3 inline-flex items-center rounded-full bg-[#EBF3FE] px-3 py-1.5 text-[11px] font-bold text-[#1E6BFF]">교재별 답지와 해설을 한곳에서</div>
      <h1 className="font-extrabold text-[#191F28]">찾는 교재의 답지,<br className="sm:hidden"/> <span className="text-[#1E6BFF]">빠르게 확인하세요</span></h1>
      <p className="hero-description mt-3 text-sm text-[#6B7684]">교재명이나 출판사, 과목으로 필요한 자료를 찾아보세요.</p>
      <div className="mx-auto mt-5 max-w-[700px]"><SearchBar value={query} onChange={onQueryChange} onSubmit={onSearch}/><PopularSearches tags={suggestions} onSelect={tag => { onQueryChange(tag); onSearch(); }}/></div>
    </section>
  );
}
