import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Landmark, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OpportunityCard } from '../components/OpportunityCard';

export const SchemesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    categories,
    schemes,
    states,
    stateCities,
    selectedStateCode,
    setSelectedStateCode,
    selectedState,
    selectedCityName,
    setSelectedCityName,
    evaluations,
    t,
  } = useApp();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? '');
  const [govLevel, setGovLevel] = useState<'all' | 'central' | 'state'>('all');

  const evalMap = useMemo(() => {
    const m = new Map<string, (typeof evaluations)[number]>();
    for (const ev of evaluations) {
      if (ev.opportunityType === 'scheme') m.set(ev.opportunityId, ev);
    }
    return m;
  }, [evaluations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (govLevel !== 'all' && s.government_level !== govLevel) return false;
      if (selectedCategory && s.category_slug !== selectedCategory) return false;
      if (q) {
        const hay = `${s.title} ${s.short_summary} ${s.description} ${s.benefits} ${s.category_name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [schemes, govLevel, selectedCategory, query]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <Landmark className="h-3.5 w-3.5" /> Module 1: Government Welfare Schemes
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Central & State Welfare Schemes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover agriculture, women welfare, senior citizen, healthcare, housing, disability,
            and food support across India.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="pb-card mt-6 p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scheme name, benefit, or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
          >
            <option value="">All 10 Welfare Categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by State or UT"
            value={selectedStateCode ?? ''}
            onChange={(e) => setSelectedStateCode(e.target.value || null)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
          >
            <option value="">All India (Select State / UT)</option>
            {states.map((st) => (
              <option key={st.code} value={st.code}>
                {st.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by City or District"
            value={selectedCityName ?? ''}
            disabled={!selectedStateCode || stateCities.length === 0}
            onChange={(e) => setSelectedCityName(e.target.value || null)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm disabled:opacity-50"
          >
            <option value="">
              {selectedState ? `All Cities in ${selectedState.name}` : 'Select State for Cities'}
            </option>
            {stateCities.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Filter className="h-3.5 w-3.5" /> Level:
            </span>
            {(['all', 'central', 'state'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setGovLevel(lvl)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                  govLevel === lvl
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                {lvl === 'all'
                  ? 'All (Central + State)'
                  : lvl === 'central'
                    ? 'Central Government'
                    : 'State / UT Specific'}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Showing {filtered.length} scheme{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="pb-card mt-8 p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">{t('noResultsTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600">{t('noResultsDesc')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleCategoryChange('');
              setGovLevel('all');
            }}
            className="pb-btn-secondary mt-4"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <OpportunityCard
              key={s.id}
              opportunityType="scheme"
              id={s.id}
              slug={s.slug}
              title={s.title}
              shortSummary={s.short_summary}
              badgeText={s.category_name || 'Welfare'}
              governmentLevel={s.government_level}
              applicableStateCodes={s.applicable_state_codes}
              isPanIndia={s.is_pan_india}
              lastVerifiedDate={s.last_verified_date}
              verificationStatus={s.verification_status}
              deadline={s.application_deadline}
              officialUrl={s.source_url}
              evaluation={evalMap.get(s.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
};
