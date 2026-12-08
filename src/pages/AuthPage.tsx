import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useApp } from '../context/AppContext';
import { EDUCATION_LEVEL_OPTIONS, OCCUPATION_OPTIONS } from '../data/seedCatalog';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { calculateAgeFromDob } from '../engine/eligibilityEngine';
import type { LanguageCode } from '../types/database';

const INTEREST_CHOICES = [
  'Agriculture and Farmers',
  'Women Empowerment',
  'Healthcare Assistance',
  'Housing Assistance',
  'Financial Assistance',
  'Education & Scholarships',
  'Skill Training',
  'Senior Citizen Welfare',
];

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  const { isSupabaseReady, states, districts, setSelectedStateCode, setLanguage } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration profile fields
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [occupation, setOccupation] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>('en');
  const [interests, setInterests] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectedStateObj = useMemo(
    () => states.find((s) => s.code === stateCode) ?? null,
    [states, stateCode]
  );

  const stateDistricts = useMemo(() => {
    if (!selectedStateObj) return [];
    return districts.filter((d) => d.state_id === selectedStateObj.id);
  }, [districts, selectedStateObj]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabase) {
      setErrorMsg(
        'Supabase Auth is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/dashboard');
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        const computedAge = age ? Number(age) : calculateAgeFromDob(dob);

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;

        if (data.user && data.session) {
          await supabase.from('profiles').upsert(
            {
              id: data.user.id,
              full_name: fullName.trim(),
              email,
              date_of_birth: dob || null,
              age: computedAge,
              state_id: selectedStateObj?.id ?? null,
              district_id: districtId && !districtId.startsWith('local-') ? districtId : null,
              education_level: educationLevel || null,
              occupation: occupation || null,
              annual_family_income: annualIncome ? Number(annualIncome) : null,
              preferred_language: preferredLanguage,
              interests,
            },
            { onConflict: 'id' }
          );

          if (stateCode) setSelectedStateCode(stateCode);
          setLanguage(preferredLanguage);
          navigate('/dashboard');
        } else {
          setSuccessMsg(
            'Account created! Please verify your email address if confirmation is enabled, then sign in.'
          );
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="pb-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Sign In to PovertyBridge' : 'Create Your PovertyBridge Account'}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {mode === 'login'
                ? 'Access your personalized recommendations, saved schemes, and application checklist.'
                : 'Share basic details to personalize welfare schemes, scholarships, and skill training.'}
            </p>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                mode === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                mode === 'register' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {!isSupabaseReady && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supabase environment variables are not configured yet. You can still test personalized
            matching without an account on the{' '}
            <button
              type="button"
              onClick={() => navigate('/eligibility')}
              className="font-bold underline cursor-pointer"
            >
              Eligibility Checker
            </button>
            .
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-slate-700">
              Email Address *
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Password *
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
              />
            </label>
          </div>

          {mode === 'register' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-slate-700">
                  Full Name *
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  />
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  Preferred Language
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} ({l.name})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  Date of Birth (or enter Age)
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  />
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  Age (Years)
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g., 24"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  />
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  State / Union Territory *
                  <select
                    required
                    value={stateCode}
                    onChange={(e) => {
                      setStateCode(e.target.value);
                      setDistrictId('');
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
                  City / District
                  <select
                    value={districtId}
                    disabled={stateDistricts.length === 0}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal disabled:opacity-50"
                  >
                    <option value="">
                      {selectedStateObj
                        ? `Select City / District in ${selectedStateObj.name}`
                        : 'Select State first'}
                    </option>
                    {stateDistricts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold text-slate-700">
                  Education Level
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  >
                    <option value="">Select Education</option>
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
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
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

                <label className="block text-xs font-bold text-slate-700 sm:col-span-2">
                  Annual Family Income (₹)
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={annualIncome}
                    onChange={(e) => setAnnualIncome(e.target.value)}
                    placeholder="e.g., 150000"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700">Areas of Interest</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {INTEREST_CHOICES.map((item) => {
                    const active = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              {successMsg}
            </div>
          )}

          <button type="submit" disabled={submitting} className="pb-btn-primary w-full">
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Free Account'}
            </span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3.5 w-3.5 text-emerald-700" />
            <ShieldCheck className="h-3.5 w-3.5 text-sky-700" />
            We collect only essential eligibility fields and protect your data with Supabase Row
            Level Security.
          </p>
        </form>
      </div>
    </main>
  );
};
