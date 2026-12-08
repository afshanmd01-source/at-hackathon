import React, { useMemo, useState } from 'react';
import { GraduationCap, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EDUCATION_LEVEL_OPTIONS } from '../data/seedCatalog';
import { OpportunityCard } from '../components/OpportunityCard';

export const ScholarshipsPage: React.FC = () => {
  const {
    scholarships,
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

  const [query, setQuery] = useState('');
  const [educationFilter, setEducationFilter] = useState('');
  const [maxIncomeFilter, setMaxIncomeFilter] = useState<string>('');

  const evalMap = useMemo(() => {
    const m = new Map<string, (typeof evaluations)[number]>();
    for (const ev of evaluations) {
      if (ev.opportunityType === 'scholarship') m.set(ev.opportunityId, ev);
    }
    return m;
  }, [evaluations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const incomeCap = maxIncomeFilter ? Number(maxIncomeFilter) : null;

    return scholarships.filter((sc) => {
      if (educationFilter && !sc.education_levels.includes(educationFilter)) return false;
      if (incomeCap !== null && sc.max_annual_income !== null && sc.max_annual_income < incomeCap) {
        return false;
      }
      if (q) {
        const hay = `${sc.title} ${sc.provider} ${sc.short_summary} ${sc.eligible_courses.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scholarships, educationFilter, maxIncomeFilter, query]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
          <GraduationCap className="h-3.5 w-3.5" /> Module 2: Scholarship Finder
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
          Educational Scholarships Across India
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Find scholarships for school, pre-university, diploma, undergraduate, postgraduate, and
          professional courses via NSP and State portals.
        </p>
      </div>

      {/* Filters */}
      <div className="pb-card mt-6 grid gap-3 p-4 md:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scholarship or course..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by education level"
          value={educationFilter}
          onChange={(e) => setEducationFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
        >
          <option value="">All Education Levels</option>
          {EDUCATION_LEVEL_OPTIONS.filter((e) => e !== 'No Formal Schooling').map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by family annual income"
          value={maxIncomeFilter}
          onChange={(e) => setMaxIncomeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
        >
          <option value="">Any Family Income</option>
          <option value="250000">Family Income ≤ ₹2,50,000/yr</option>
          <option value="450000">Family Income ≤ ₹4,50,000/yr</option>
          <option value="800000">Family Income ≤ ₹8,00,000/yr</option>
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

      {filtered.length === 0 ? (
        <div className="pb-card mt-8 p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">{t('noResultsTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600">{t('noResultsDesc')}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sc) => (
            <OpportunityCard
              key={sc.id}
              opportunityType="scholarship"
              id={sc.id}
              slug={sc.slug}
              title={sc.title}
              shortSummary={sc.short_summary}
              badgeText={sc.education_levels[0] || 'Scholarship'}
              governmentLevel={sc.government_level}
              applicableStateCodes={sc.applicable_state_codes}
              isPanIndia={sc.is_pan_india}
              lastVerifiedDate={sc.last_verified_date}
              verificationStatus={sc.verification_status}
              deadline={sc.application_deadline}
              officialUrl={sc.source_url}
              evaluation={evalMap.get(sc.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
};
