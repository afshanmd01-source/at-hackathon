import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAgeFromDob,
  ELIGIBILITY_DISCLAIMER,
  evaluateAllOpportunities,
  getAgeGroupLabel,
} from '../engine/eligibilityEngine';
import { EDUCATION_LEVEL_OPTIONS, OCCUPATION_OPTIONS } from '../data/seedCatalog';
import type { EligibilityMatchCategory, UserProfile } from '../types/database';

const INTEREST_OPTIONS = [
  'Agriculture and Farmers',
  'Women Empowerment',
  'Healthcare Assistance',
  'Housing Assistance',
  'Financial Assistance',
  'Education & Scholarships',
  'Skill Training',
  'Senior Citizen Welfare',
  'Disability Support',
];

export const EligibilityPage: React.FC = () => {
  const {
    user,
    profile,
    states,
    districts,
    selectedState,
    setSelectedStateCode,
    schemes,
    scholarships,
    skillPrograms,
    saveProfile,
    t,
  } = useApp();

  const [formState, setFormState] = useState<Partial<UserProfile>>({
    age: profile?.age ?? calculateAgeFromDob(profile?.date_of_birth) ?? null,
    date_of_birth: profile?.date_of_birth ?? '',
    gender: profile?.gender ?? 'prefer_not_to_say',
    state_id: profile?.state_id ?? selectedState?.id ?? null,
    district_id: profile?.district_id ?? null,
    education_level: profile?.education_level ?? '',
    occupation: profile?.occupation ?? '',
    annual_family_income: profile?.annual_family_income ?? null,
    has_disability: profile?.has_disability ?? false,
    is_bpl_card_holder: profile?.is_bpl_card_holder ?? false,
    is_rural_resident: profile?.is_rural_resident ?? null,
    interests: profile?.interests ?? [],
  });

  const [activeTab, setActiveTab] = useState<EligibilityMatchCategory>('potentially_eligible');
  const [savingMsg, setSavingMsg] = useState<string | null>(null);

  const activeState = useMemo(() => {
    if (formState.state_id) {
      return states.find((s) => s.id === formState.state_id) ?? selectedState;
    }
    return selectedState;
  }, [formState.state_id, states, selectedState]);

  const stateDistricts = useMemo(() => {
    if (!activeState) return [];
    return districts.filter((d) => d.state_id === activeState.id);
  }, [districts, activeState]);

  const selectedDistrictName = useMemo(() => {
    if (!formState.district_id) return null;
    return districts.find((d) => d.id === formState.district_id)?.name ?? null;
  }, [formState.district_id, districts]);

  const results = useMemo(() => {
    return evaluateAllOpportunities(
      formState,
      activeState ?? null,
      schemes,
      scholarships,
      skillPrograms,
      selectedDistrictName
    );
  }, [formState, activeState, schemes, scholarships, skillPrograms, selectedDistrictName]);

  const counts = useMemo(
    () => ({
      potentially_eligible: results.filter((r) => r.category === 'potentially_eligible').length,
      additional_info_required: results.filter((r) => r.category === 'additional_info_required')
        .length,
      does_not_match: results.filter((r) => r.category === 'does_not_match').length,
    }),
    [results]
  );

  const visibleResults = results.filter((r) => r.category === activeTab);

  const effectiveAge = formState.age ?? calculateAgeFromDob(formState.date_of_birth);
  const ageGroupLabel = getAgeGroupLabel(effectiveAge);

  const toggleInterest = (interest: string) => {
    setFormState((prev) => {
      const current = prev.interests ?? [];
      const next = current.includes(interest)
        ? current.filter((i) => i !== interest)
        : [...current, interest];
      return { ...prev, interests: next };
    });
  };

  const handleSaveToProfile = async () => {
    if (!user) return;
    setSavingMsg(null);
    try {
      await saveProfile({
        age: formState.age ?? null,
        date_of_birth: formState.date_of_birth || null,
        gender: formState.gender ?? 'prefer_not_to_say',
        state_id: formState.state_id ?? null,
        district_id: formState.district_id ?? null,
        education_level: formState.education_level || null,
        occupation: formState.occupation || null,
        annual_family_income: formState.annual_family_income ?? null,
        has_disability: Boolean(formState.has_disability),
        is_bpl_card_holder: Boolean(formState.is_bpl_card_holder),
        is_rural_resident: formState.is_rural_resident ?? null,
        interests: formState.interests ?? [],
      });
      setSavingMsg('Profile updated! Your dashboard recommendations have been refreshed.');
    } catch (err) {
      setSavingMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  const getDetailLink = (type: string, id: string) => {
    if (type === 'scheme') {
      const found = schemes.find((s) => s.id === id);
      return found ? `/schemes/${found.slug}` : '/schemes';
    }
    if (type === 'scholarship') {
      const found = scholarships.find((s) => s.id === id);
      return found ? `/scholarships/${found.slug}` : '/scholarships';
    }
    const found = skillPrograms.find((s) => s.id === id);
    return found ? `/skills/${found.slug}` : '/skills';
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <Sparkles className="h-3.5 w-3.5" /> Smart Rule-Based Eligibility Engine
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Check Your Personalized Eligibility
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your details below to compare against welfare schemes, scholarships, and skill
            programs across India.
          </p>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-900">
          Age Personalization Group: <strong className="text-emerald-800">{ageGroupLabel}</strong>
        </div>
      </div>

      {/* Input Form */}
      <section className="pb-card mt-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-bold text-slate-700">
            Age (Years)
            <input
              type="number"
              min={0}
              max={120}
              value={formState.age ?? ''}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  age: e.target.value === '' ? null : Number(e.target.value),
                }))
              }
              placeholder="e.g., 22"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            State / Union Territory
            <select
              value={activeState?.code ?? ''}
              onChange={(e) => {
                const code = e.target.value || null;
                setSelectedStateCode(code);
                const st = states.find((s) => s.code === code) ?? null;
                setFormState((p) => ({ ...p, state_id: st?.id ?? null, district_id: null }));
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            >
              <option value="">Select State / UT</option>
              {states.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            City / District (Optional)
            <select
              value={formState.district_id ?? ''}
              disabled={stateDistricts.length === 0}
              onChange={(e) =>
                setFormState((p) => ({ ...p, district_id: e.target.value || null }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal disabled:opacity-50"
            >
              <option value="">
                {activeState ? `All Cities in ${activeState.name}` : 'Select State first'}
              </option>
              {stateDistricts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Annual Family Income (₹)
            <input
              type="number"
              min={0}
              step={10000}
              value={formState.annual_family_income ?? ''}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  annual_family_income: e.target.value === '' ? null : Number(e.target.value),
                }))
              }
              placeholder="e.g., 180000"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Education Level
            <select
              value={formState.education_level ?? ''}
              onChange={(e) =>
                setFormState((p) => ({ ...p, education_level: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            >
              <option value="">Select Education Level</option>
              {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Occupation
            <select
              value={formState.occupation ?? ''}
              onChange={(e) => setFormState((p) => ({ ...p, occupation: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            >
              <option value="">Select Occupation</option>
              {OCCUPATION_OPTIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Gender (Voluntary, for women-specific schemes)
            <select
              value={formState.gender ?? 'prefer_not_to_say'}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  gender: e.target.value as UserProfile['gender'],
                }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            >
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Residence Type
            <select
              value={
                formState.is_rural_resident === null || formState.is_rural_resident === undefined
                  ? ''
                  : formState.is_rural_resident
                    ? 'rural'
                    : 'urban'
              }
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  is_rural_resident:
                    e.target.value === '' ? null : e.target.value === 'rural',
                }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
            >
              <option value="">Not specified</option>
              <option value="rural">Rural (Gram Panchayat)</option>
              <option value="urban">Urban (City / Town)</option>
            </select>
          </label>
        </div>

        {/* Checkboxes & Interests */}
        <div className="mt-4 flex flex-wrap gap-6 border-t border-slate-100 pt-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formState.is_bpl_card_holder)}
              onChange={(e) =>
                setFormState((p) => ({ ...p, is_bpl_card_holder: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            BPL / Antyodaya Ration Card Holder
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(formState.has_disability)}
              onChange={(e) =>
                setFormState((p) => ({ ...p, has_disability: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            Person with Disability (PwD / UDID)
          </label>
        </div>

        <div className="mt-4">
          <p className="text-xs font-bold text-slate-700">Areas of Interest (Optional)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((int) => {
              const selected = (formState.interests ?? []).includes(int);
              return (
                <button
                  key={int}
                  type="button"
                  onClick={() => toggleInterest(int)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {int}
                </button>
              );
            })}
          </div>
        </div>

        {user && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={handleSaveToProfile} className="pb-btn-primary">
              <RefreshCw className="h-4 w-4" />
              Save to Profile & Refresh Recommendations
            </button>
            {savingMsg && <span className="text-xs font-semibold text-emerald-700">{savingMsg}</span>}
          </div>
        )}
      </section>

      {/* Non-guarantee disclaimer */}
      <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <p>{ELIGIBILITY_DISCLAIMER}</p>
      </div>

      {/* Three Result Categories Tabs */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab('potentially_eligible')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            activeTab === 'potentially_eligible'
              ? 'border-emerald-600 bg-emerald-50 shadow-sm'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              {t('potentiallyEligible')}
            </span>
            <span className="text-xs text-slate-600">Strong match with your details</span>
          </div>
          <span className="rounded-full bg-emerald-700 px-3 py-1 text-sm font-extrabold text-white">
            {counts.potentially_eligible}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('additional_info_required')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            activeTab === 'additional_info_required'
              ? 'border-amber-500 bg-amber-50 shadow-sm'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
              <HelpCircle className="h-4 w-4 text-amber-700" />
              {t('additionalInfoRequired')}
            </span>
            <span className="text-xs text-slate-600">Missing some profile criteria</span>
          </div>
          <span className="rounded-full bg-amber-600 px-3 py-1 text-sm font-extrabold text-white">
            {counts.additional_info_required}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('does_not_match')}
          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            activeTab === 'does_not_match'
              ? 'border-slate-500 bg-slate-100 shadow-sm'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <XCircle className="h-4 w-4 text-slate-600" />
              {t('doesNotMatch')}
            </span>
            <span className="text-xs text-slate-600">Does not fit criteria right now</span>
          </div>
          <span className="rounded-full bg-slate-700 px-3 py-1 text-sm font-extrabold text-white">
            {counts.does_not_match}
          </span>
        </button>
      </div>

      {/* Results List */}
      <div className="mt-6 space-y-4">
        {visibleResults.length === 0 ? (
          <div className="pb-card p-8 text-center text-sm text-slate-600">
            <AlertCircle className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            No items in this category for your current inputs. Try switching tabs or filling out
            more fields above.
          </div>
        ) : (
          visibleResults.map((ev) => (
            <article key={`${ev.opportunityType}-${ev.opportunityId}`} className="pb-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-900">
                      {ev.opportunityType === 'scheme'
                        ? 'Welfare Scheme'
                        : ev.opportunityType === 'scholarship'
                          ? 'Scholarship'
                          : 'Skill Program'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {ev.governmentLevel === 'central' ? 'Central Govt' : 'State / UT Govt'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{ev.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{ev.shortSummary}</p>
                </div>

                <Link
                  to={getDetailLink(ev.opportunityType, ev.opportunityId)}
                  className="pb-btn-primary !py-2 !text-xs"
                >
                  <span>View Details & Apply</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {ev.matchedReasons.length > 0 && (
                  <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-950">
                    <strong className="block mb-1">Why it matches:</strong>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {ev.matchedReasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {ev.missingInfoReasons.length > 0 && (
                  <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
                    <strong className="block mb-1">Needed to confirm:</strong>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {ev.missingInfoReasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {ev.mismatchReasons.length > 0 && (
                  <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-950">
                    <strong className="block mb-1">Why it does not match:</strong>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {ev.mismatchReasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
};
