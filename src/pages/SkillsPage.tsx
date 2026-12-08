import React, { useMemo, useState } from 'react';
import { Search, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/seedCatalog';
import { OpportunityCard } from '../components/OpportunityCard';

export const SkillsPage: React.FC = () => {
  const {
    skillPrograms,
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
  const [categoryFilter, setCategoryFilter] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);

  const evalMap = useMemo(() => {
    const m = new Map<string, (typeof evaluations)[number]>();
    for (const ev of evaluations) {
      if (ev.opportunityType === 'skill_program') m.set(ev.opportunityId, ev);
    }
    return m;
  }, [evaluations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skillPrograms.filter((sk) => {
      if (categoryFilter && sk.category !== categoryFilter) return false;
      if (freeOnly && !sk.is_free) return false;
      if (
        selectedCityName &&
        sk.available_districts.length > 0 &&
        !sk.available_districts.some((d) =>
          d.toLowerCase().includes(selectedCityName.toLowerCase()) ||
          selectedCityName.toLowerCase().includes(d.toLowerCase())
        )
      ) {
        return false;
      }
      if (q) {
        const hay = `${sk.title} ${sk.category} ${sk.skills_taught.join(' ')} ${sk.short_summary} ${sk.training_provider}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [skillPrograms, categoryFilter, freeOnly, selectedCityName, query]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
          <Wrench className="h-3.5 w-3.5" /> Module 3: Skill Development Programs
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
          Skill Training & Vocational Programs
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Explore free and government-sponsored training in digital literacy, electrical work,
          mobile repair, tailoring, farming, welding, and entrepreneurship.
        </p>
      </div>

      {/* Filters */}
      <div className="pb-card mt-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills (e.g., tailoring, solar)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            aria-label="Filter by training category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
          >
            <option value="">All 10 Skill Categories</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by State or UT"
            value={selectedStateCode ?? ''}
            onChange={(e) => {
              setSelectedStateCode(e.target.value || null);
            }}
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
            {stateCities.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            Show 100% Free Training Programs Only
          </label>
          <span className="text-xs font-semibold text-slate-600">
            Showing {filtered.length} program{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="pb-card mt-8 p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">{t('noResultsTitle')}</h2>
          <p className="mt-1 text-sm text-slate-600">{t('noResultsDesc')}</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sk) => (
            <OpportunityCard
              key={sk.id}
              opportunityType="skill_program"
              id={sk.id}
              slug={sk.slug}
              title={sk.title}
              shortSummary={sk.short_summary}
              badgeText={sk.is_free ? 'Free Training' : sk.category}
              governmentLevel={sk.government_level}
              applicableStateCodes={sk.applicable_state_codes}
              isPanIndia={sk.is_pan_india}
              lastVerifiedDate={sk.last_verified_date}
              verificationStatus={sk.verification_status}
              officialUrl={sk.source_url}
              evaluation={evalMap.get(sk.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
};
