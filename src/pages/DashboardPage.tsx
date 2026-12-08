import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  GraduationCap,
  Landmark,
  MapPin,
  Save,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EDUCATION_LEVEL_OPTIONS, OCCUPATION_OPTIONS } from '../data/seedCatalog';

export const DashboardPage: React.FC = () => {
  const {
    user,
    profile,
    states,
    districts,
    selectedState,
    schemes,
    scholarships,
    skillPrograms,
    evaluations,
    savedOpportunities,
    applications,
    recentlyViewed,
    notifications,
    saveProfile,
    markRead,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [stateId, setStateId] = useState(profile?.state_id ?? selectedState?.id ?? '');
  const [districtId, setDistrictId] = useState(profile?.district_id ?? '');
  const [educationLevel, setEducationLevel] = useState(profile?.education_level ?? '');
  const [occupation, setOccupation] = useState(profile?.occupation ?? '');
  const [annualIncome, setAnnualIncome] = useState(
    profile?.annual_family_income !== null && profile?.annual_family_income !== undefined
      ? String(profile.annual_family_income)
      : ''
  );
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const stateDistricts = useMemo(
    () => (stateId ? districts.filter((d) => d.state_id === stateId) : []),
    [districts, stateId]
  );

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="pb-card p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">Personal Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in or register to access your personalized recommendations, saved opportunities,
            and application progress tracker.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/auth?mode=login" className="pb-btn-secondary">
              Sign In
            </Link>
            <Link to="/auth?mode=register" className="pb-btn-primary">
              Register Free
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const eligibleSchemes = evaluations
    .filter((e) => e.opportunityType === 'scheme' && e.category !== 'does_not_match')
    .slice(0, 4);
  const eligibleScholarships = evaluations
    .filter((e) => e.opportunityType === 'scholarship' && e.category !== 'does_not_match')
    .slice(0, 4);
  const eligibleSkills = evaluations
    .filter((e) => e.opportunityType === 'skill_program' && e.category !== 'does_not_match')
    .slice(0, 4);

  const upcomingDeadlines = [
    ...schemes
      .filter((s) => s.application_deadline)
      .map((s) => ({ title: s.title, deadline: s.application_deadline!, to: `/schemes/${s.slug}` })),
    ...scholarships
      .filter((s) => s.application_deadline)
      .map((s) => ({
        title: s.title,
        deadline: s.application_deadline!,
        to: `/scholarships/${s.slug}`,
      })),
  ].sort((a, b) => a.deadline.localeCompare(b.deadline));

  const resolveOpportunityMeta = (type: string, id: string) => {
    if (type === 'scheme') {
      const s = schemes.find((x) => x.id === id);
      return { title: s?.title ?? 'Welfare Scheme', to: s ? `/schemes/${s.slug}` : '/schemes' };
    }
    if (type === 'scholarship') {
      const s = scholarships.find((x) => x.id === id);
      return {
        title: s?.title ?? 'Scholarship',
        to: s ? `/scholarships/${s.slug}` : '/scholarships',
      };
    }
    const s = skillPrograms.find((x) => x.id === id);
    return { title: s?.title ?? 'Skill Program', to: s ? `/skills/${s.slug}` : '/skills' };
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    try {
      await saveProfile({
        full_name: fullName,
        age: age ? Number(age) : null,
        state_id: stateId || null,
        district_id: districtId || null,
        education_level: educationLevel || null,
        occupation: occupation || null,
        annual_family_income: annualIncome ? Number(annualIncome) : null,
      });
      setEditing(false);
      setSaveMessage('Profile updated and recommendations refreshed.');
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Welcome & Profile Summary */}
      <section className="pb-card bg-gradient-to-r from-emerald-50 to-sky-50 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <UserCheck className="h-4 w-4" /> Citizen Dashboard
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Welcome, {profile?.full_name || user.email}
            </h1>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1">
                <MapPin className="h-3.5 w-3.5 text-sky-700" />
                State/UT: {selectedState?.name ?? 'All India'}
                {profile?.district_id
                  ? ` (${districts.find((d) => d.id === profile.district_id)?.name ?? ''})`
                  : ''}
              </span>
              {profile?.age !== null && profile?.age !== undefined && (
                <span className="rounded-full bg-white px-3 py-1">Age: {profile.age} yrs</span>
              )}
              {profile?.occupation && (
                <span className="rounded-full bg-white px-3 py-1">{profile.occupation}</span>
              )}
              {profile?.annual_family_income !== null &&
                profile?.annual_family_income !== undefined && (
                  <span className="rounded-full bg-white px-3 py-1">
                    Income: ₹{profile.annual_family_income.toLocaleString('en-IN')}/yr
                  </span>
                )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFullName(profile?.full_name ?? '');
              setAge(profile?.age ? String(profile.age) : '');
              setStateId(profile?.state_id ?? selectedState?.id ?? '');
              setDistrictId(profile?.district_id ?? '');
              setEducationLevel(profile?.education_level ?? '');
              setOccupation(profile?.occupation ?? '');
              setAnnualIncome(
                profile?.annual_family_income !== null &&
                  profile?.annual_family_income !== undefined
                  ? String(profile.annual_family_income)
                  : ''
              );
              setEditing((prev) => !prev);
            }}
            className="pb-btn-secondary"
          >
            <Edit3 className="h-4 w-4" />
            <span>{editing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {saveMessage && (
          <p className="mt-3 text-xs font-semibold text-emerald-800">{saveMessage}</p>
        )}

        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 grid gap-3 rounded-2xl border border-sky-200 bg-white p-4 sm:grid-cols-3"
          >
            <label className="text-xs font-bold text-slate-700">
              Full Name
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              Age
              <input
                type="number"
                min={0}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              Annual Family Income (₹)
              <input
                type="number"
                min={0}
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-bold text-slate-700">
              State / UT
              <select
                value={stateId}
                onChange={(e) => {
                  setStateId(e.target.value);
                  setDistrictId('');
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              >
                <option value="">Select State / UT</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              City / District
              <select
                value={districtId}
                disabled={stateDistricts.length === 0}
                onChange={(e) => setDistrictId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal disabled:opacity-50"
              >
                <option value="">Select City / District</option>
                {stateDistricts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Education Level
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              >
                <option value="">Select Education</option>
                {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Occupation
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
              >
                <option value="">Select Occupation</option>
                {OCCUPATION_OPTIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button type="submit" className="pb-btn-primary w-full !py-2">
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Recommended Sections */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Landmark className="h-5 w-5 text-emerald-700" /> Recommended Welfare Schemes
          </h2>
          <ul className="mt-3 space-y-2.5">
            {eligibleSchemes.map((ev) => {
              const meta = resolveOpportunityMeta('scheme', ev.opportunityId);
              return (
                <li key={ev.opportunityId} className="rounded-xl bg-emerald-50/60 p-3">
                  <Link to={meta.to} className="text-sm font-bold text-slate-900 hover:text-emerald-800">
                    {ev.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-600">{ev.matchedReasons[0] ?? ev.shortSummary}</p>
                </li>
              );
            })}
          </ul>
          <Link to="/eligibility" className="mt-3 inline-block text-xs font-bold text-emerald-700 hover:underline">
            View full eligibility breakdown →
          </Link>
        </section>

        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <GraduationCap className="h-5 w-5 text-sky-700" /> Recommended Scholarships
          </h2>
          <ul className="mt-3 space-y-2.5">
            {eligibleScholarships.map((ev) => {
              const meta = resolveOpportunityMeta('scholarship', ev.opportunityId);
              return (
                <li key={ev.opportunityId} className="rounded-xl bg-sky-50/70 p-3">
                  <Link to={meta.to} className="text-sm font-bold text-slate-900 hover:text-sky-800">
                    {ev.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-600">{ev.matchedReasons[0] ?? ev.shortSummary}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Wrench className="h-5 w-5 text-emerald-700" /> Recommended Skill Programs
          </h2>
          <ul className="mt-3 space-y-2.5">
            {eligibleSkills.map((ev) => {
              const meta = resolveOpportunityMeta('skill_program', ev.opportunityId);
              return (
                <li key={ev.opportunityId} className="rounded-xl bg-emerald-50/60 p-3">
                  <Link to={meta.to} className="text-sm font-bold text-slate-900 hover:text-emerald-800">
                    {ev.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-600">{ev.matchedReasons[0] ?? ev.shortSummary}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Saved, Applications, Deadlines, Recently Viewed */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Bookmark className="h-5 w-5 text-emerald-700" /> Saved Opportunities ({savedOpportunities.length})
          </h2>
          {savedOpportunities.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              You have not saved any schemes yet. Click "Save" on any opportunity to bookmark it here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {savedOpportunities.map((item) => {
                const meta = resolveOpportunityMeta(item.opportunity_type, item.opportunity_id);
                return (
                  <li key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                    <Link to={meta.to} className="text-sm font-semibold text-slate-900 hover:text-emerald-700">
                      {meta.title}
                    </Link>
                    <span className="text-[11px] font-semibold uppercase text-slate-500">
                      {item.opportunity_type.replace('_', ' ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ClipboardList className="h-5 w-5 text-sky-700" /> Application Progress ({applications.length})
          </h2>
          {applications.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Open any opportunity’s Application Assistance section to track document checklists and submission status.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {applications.map((app) => {
                const meta = resolveOpportunityMeta(app.opportunity_type, app.opportunity_id);
                return (
                  <li key={app.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={meta.to} className="text-sm font-bold text-slate-900 hover:underline">
                        {app.opportunity_title}
                      </Link>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                        <CheckCircle2 className="h-3 w-3" />
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                    {app.reference_number && (
                      <p className="mt-1 text-xs text-slate-600">Ref ID: {app.reference_number}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarClock className="h-5 w-5 text-amber-600" /> Important Deadline Reminders
          </h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No upcoming fixed deadlines.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {upcomingDeadlines.map((d) => (
                <li key={d.title} className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-xs">
                  <Link to={d.to} className="font-bold text-slate-900 hover:underline">
                    {d.title}
                  </Link>
                  <span className="font-bold text-amber-800">{d.deadline}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="pb-card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Eye className="h-5 w-5 text-sky-700" /> Recently Viewed & Notifications
          </h2>
          <div className="mt-3 space-y-3">
            {recentlyViewed.slice(0, 4).map((rv) => {
              const meta = resolveOpportunityMeta(rv.opportunityType, rv.opportunityId);
              return (
                <Link
                  key={`${rv.opportunityType}-${rv.opportunityId}`}
                  to={meta.to}
                  className="block rounded-xl bg-slate-50 p-2.5 text-xs font-semibold text-slate-800 hover:bg-sky-50"
                >
                  {rv.title}
                </Link>
              );
            })}

            {notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-sky-100 bg-sky-50/50 p-2.5 text-xs"
              >
                <div className="flex gap-2">
                  <Bell className="h-4 w-4 shrink-0 text-sky-700 mt-0.5" />
                  <div>
                    <strong>{n.title}</strong>
                    <p className="text-slate-600">{n.message}</p>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="font-bold text-emerald-700 cursor-pointer"
                  >
                    Read
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
