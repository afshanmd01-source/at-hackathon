import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  GraduationCap,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryIconGrid } from '../components/CategoryIconGrid';
import { SpeakButton } from '../components/SpeakButton';

export const HomePage: React.FC = () => {
  const {
    states,
    stateCities,
    selectedStateCode,
    setSelectedStateCode,
    selectedState,
    selectedCityName,
    setSelectedCityName,
    schemes,
    scholarships,
    skillPrograms,
    evaluations,
    isSupabaseReady,
    t,
  } = useApp();

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const quickMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; title: string; to: string; summary: string }[] = [];
    for (const s of schemes) {
      if (
        s.title.toLowerCase().includes(q) ||
        s.short_summary.toLowerCase().includes(q) ||
        (s.category_name || '').toLowerCase().includes(q)
      ) {
        results.push({ type: 'Welfare Scheme', title: s.title, to: `/schemes/${s.slug}`, summary: s.short_summary });
      }
    }
    for (const sc of scholarships) {
      if (sc.title.toLowerCase().includes(q) || sc.short_summary.toLowerCase().includes(q)) {
        results.push({ type: 'Scholarship', title: sc.title, to: `/scholarships/${sc.slug}`, summary: sc.short_summary });
      }
    }
    for (const sk of skillPrograms) {
      if (
        sk.title.toLowerCase().includes(q) ||
        sk.short_summary.toLowerCase().includes(q) ||
        sk.category.toLowerCase().includes(q)
      ) {
        results.push({ type: 'Skill Program', title: sk.title, to: `/skills/${sk.slug}`, summary: sk.short_summary });
      }
    }
    return results.slice(0, 6);
  }, [query, schemes, scholarships, skillPrograms]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/schemes?q=${encodeURIComponent(query.trim())}`);
  };

  const onlyStates = states.filter((s) => s.type === 'state');
  const onlyUTs = states.filter((s) => s.type === 'union_territory');
  const eligibleCount = evaluations.filter((e) => e.category === 'potentially_eligible').length;

  return (
    <main>
      {!isSupabaseReady && (
        <div className="border-b border-sky-200 bg-sky-50 px-4 py-2.5 text-center text-xs text-sky-950">
          <strong>Catalog Preview Mode:</strong> Browse all verified schemes and test the
          eligibility engine now. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> and run the SQL migrations to
          enable live PostgreSQL persistence, user login, and admin editing.
        </div>
      )}

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-sky-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-50">
                <Sparkles className="h-3.5 w-3.5 text-sky-200" />
                <span>{t('tagline')}</span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {t('heroTitle')}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-50 sm:text-lg">
                {t('heroSubtitle')}
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="mt-6 max-w-2xl">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t('searchPlaceholder')}
                      aria-label="Search schemes, scholarships, and skill programs"
                      className="w-full rounded-xl border border-white/20 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-sky-400 cursor-pointer"
                  >
                    {t('searchButton')}
                  </button>
                </div>

                {/* Live Instant Search Dropdown */}
                {quickMatches.length > 0 && (
                  <div className="mt-2 rounded-xl border border-sky-100 bg-white p-2 text-slate-900 shadow-lg">
                    <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Matching Opportunities
                    </p>
                    <ul className="divide-y divide-slate-100">
                      {quickMatches.map((m) => (
                        <li key={m.to}>
                          <Link
                            to={m.to}
                            className="flex items-start justify-between gap-3 rounded-lg p-2 hover:bg-sky-50"
                          >
                            <div>
                              <span className="text-xs font-semibold text-emerald-700">
                                {m.type}
                              </span>
                              <p className="text-sm font-bold text-slate-900">{m.title}</p>
                              <p className="text-xs text-slate-600 line-clamp-1">{m.summary}</p>
                            </div>
                            <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-sky-700" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow-sm hover:bg-emerald-50"
                >
                  <span>{t('exploreSchemes')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/eligibility"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-emerald-900/40 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900/60"
                >
                  <CheckCircle2 className="h-4 w-4 text-sky-200" />
                  <span>{t('checkMyEligibility')}</span>
                </Link>
                <SpeakButton text={`${t('heroTitle')}. ${t('heroSubtitle')}`} />
              </div>
            </div>

            {/* State Selection & Quick Summary Card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/20 bg-white p-5 text-slate-900 shadow-xl">
                <div className="flex items-center gap-2 text-emerald-800">
                  <MapPin className="h-5 w-5" />
                  <h2 className="text-base font-bold">Select Your State / UT</h2>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  See Central Government schemes plus programs specific to your State or Union
                  Territory.
                </p>

                <select
                  aria-label="Choose your Indian State or Union Territory"
                  value={selectedStateCode ?? ''}
                  onChange={(e) => setSelectedStateCode(e.target.value || null)}
                  className="mt-3 w-full rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-sm font-semibold text-slate-900"
                >
                  <option value="">All India (28 States & 8 UTs)</option>
                  <optgroup label="28 States">
                    {onlyStates.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="8 Union Territories">
                    {onlyUTs.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                </select>

                <select
                  aria-label="Choose your City or District"
                  value={selectedCityName ?? ''}
                  disabled={!selectedStateCode || stateCities.length === 0}
                  onChange={(e) => setSelectedCityName(e.target.value || null)}
                  className="mt-2.5 w-full rounded-xl border border-sky-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 disabled:opacity-50"
                >
                  <option value="">
                    {selectedState
                      ? `All Cities / Districts in ${selectedState.name}`
                      : 'Select a State / UT first for Cities'}
                  </option>
                  {stateCities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <span className="block text-xl font-extrabold text-emerald-800">
                      {schemes.length}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">Schemes</span>
                  </div>
                  <div className="rounded-xl bg-sky-50 p-2.5">
                    <span className="block text-xl font-extrabold text-sky-800">
                      {scholarships.length}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">Scholarships</span>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <span className="block text-xl font-extrabold text-emerald-800">
                      {skillPrograms.length}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">Skill Courses</span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-600">
                  {selectedState ? (
                    <>
                      Showing Central schemes + <strong>{selectedState.name}</strong> programs.{' '}
                    </>
                  ) : (
                    <>Showing pan-India & state programs. </>
                  )}
                  <Link to="/eligibility" className="font-semibold text-emerald-700 hover:underline">
                    {eligibleCount} matches ready to review →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Main Category Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Link
            to="/schemes"
            className="pb-card group flex flex-col justify-between p-6 hover:border-emerald-300"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <Landmark className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 group-hover:text-emerald-800">
                {t('catSchemesTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('catSchemesDesc')}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              Browse Welfare Schemes <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/scholarships"
            className="pb-card group flex flex-col justify-between p-6 hover:border-sky-300"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-800">
                <GraduationCap className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 group-hover:text-sky-800">
                {t('catScholarshipsTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('catScholarshipsDesc')}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-sky-700">
              Find Scholarships <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/skills"
            className="pb-card group flex flex-col justify-between p-6 hover:border-emerald-300"
          >
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <Wrench className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 group-hover:text-emerald-800">
                {t('catSkillsTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('catSkillsDesc')}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              Explore Skill Training <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Easy Icon-Based Navigation Section */}
      <section className="bg-sky-50/70 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Browse by Life Need (Easy Icon Guide)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tap any category icon below to view matching support programs.
            </p>
          </div>
          <CategoryIconGrid />
        </div>
      </section>

      {/* How PovertyBridge Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
          {t('howItWorksTitle')}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="pb-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-extrabold text-white">
              1
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Select Your State & Profile
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Choose any of India’s 28 States or 8 Union Territories and share basic details like
              age, education, occupation, and family income.
            </p>
          </div>

          <div className="pb-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-700 text-sm font-extrabold text-white">
              2
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Get Personalized Recommendations
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Our rule-based eligibility engine shows what you may qualify for, what extra info is
              needed, and explains every match clearly.
            </p>
          </div>

          <div className="pb-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-extrabold text-white">
              3
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Prepare Documents & Apply Safely
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Follow step-by-step instructions, check off required documents, listen aloud if
              needed, and apply directly on official government portals.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-t border-sky-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">{t('benefitsTitle')}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-emerald-50 p-5">
              <Compass className="h-6 w-6 text-emerald-700" />
              <h3 className="mt-3 font-bold text-slate-900">All-India Coverage</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                Central + State/UT filtering across all 28 States and 8 Union Territories.
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-5">
              <ShieldCheck className="h-6 w-6 text-sky-700" />
              <h3 className="mt-3 font-bold text-slate-900">Verified Official Links</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                Every record stores source URLs, last verification dates, and official portals.
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-5">
              <Award className="h-6 w-6 text-emerald-700" />
              <h3 className="mt-3 font-bold text-slate-900">Accessible & Multilingual</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                Simple English, Hindi, Kannada, Telugu & Tamil labels plus built-in voice reading.
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-5">
              <CheckCircle2 className="h-6 w-6 text-sky-700" />
              <h3 className="mt-3 font-bold text-slate-900">Progress Tracking</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                Save opportunities, track document readiness, and stay ahead of deadlines.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
