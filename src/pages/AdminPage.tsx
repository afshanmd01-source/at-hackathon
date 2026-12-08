import React, { useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  FileUp,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  adminAddApplicationLink,
  adminAddContact,
  adminAddDocument,
  adminAddTutorial,
  adminArchiveOrDeleteOpportunity,
  adminMarkVerified,
  adminSaveScheme,
  adminSaveScholarship,
  adminSaveSkillProgram,
  adminUpsertEligibilityRule,
} from '../services/adminService';
import { fetchCatalogData, uploadOfficialFormFile } from '../services/dataService';
import { SKILL_CATEGORIES } from '../data/seedCatalog';
import type {
  GovernmentLevel,
  OpportunityType,
  Scholarship,
  SkillProgram,
  VerificationStatus,
  WelfareScheme,
} from '../types/database';

export const AdminPage: React.FC = () => {
  const { user, adminRole, categories, states, refreshCatalog } = useApp();

  const [tab, setTab] = useState<'schemes' | 'scholarships' | 'skills' | 'support'>('schemes');
  const [allSchemes, setAllSchemes] = useState<WelfareScheme[]>([]);
  const [allScholarships, setAllScholarships] = useState<Scholarship[]>([]);
  const [allSkills, setAllSkills] = useState<SkillProgram[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Scheme form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [govLevel, setGovLevel] = useState<GovernmentLevel>('central');
  const [isPanIndia, setIsPanIndia] = useState(true);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [maxIncome, setMaxIncome] = useState('');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [procedureText, setProcedureText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatus>('verified');

  // Extra fields for Scholarships & Skills
  const [provider, setProvider] = useState('');
  const [educationLevelsText, setEducationLevelsText] = useState('Undergraduate, Postgraduate');
  const [academicReq, setAcademicReq] = useState('');
  const [skillCategory, setSkillCategory] = useState(SKILL_CATEGORIES[0]);
  const [duration, setDuration] = useState('3 months');
  const [feeDetails, setFeeDetails] = useState('100% Free');

  // Support Attachments Form (Documents, Contacts, Links, Tutorials, Rules)
  const [supportType, setSupportType] = useState<OpportunityType>('scheme');
  const [supportTargetId, setSupportTargetId] = useState('');
  const [docName, setDocName] = useState('');
  const [docDesc, setDocDesc] = useState('');
  const [contactDept, setContactDept] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactPortal, setContactPortal] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [tutorialTitle, setTutorialTitle] = useState('');
  const [tutorialUrl, setTutorialUrl] = useState('');
  const [ruleNotes, setRuleNotes] = useState('');

  const loadAdminCatalog = async () => {
    const res = await fetchCatalogData({ includeDraftsForAdmin: true });
    setAllSchemes(res.schemes);
    setAllScholarships(res.scholarships);
    setAllSkills(res.skillPrograms);
    if (!categoryId && res.categories[0]) {
      setCategoryId(res.categories[0].id);
    }
  };

  useEffect(() => {
    if (adminRole) {
      loadAdminCatalog();
    }
  }, [adminRole]);

  if (!user || !adminRole) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="pb-card p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only authorized administrators listed in the <code>admin_roles</code> PostgreSQL table
            can manage schemes, scholarships, skill programs, or verification dates.
          </p>
        </div>
      </main>
    );
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setShortSummary('');
    setDescription('');
    setBenefits('');
    setGovLevel('central');
    setIsPanIndia(true);
    setSelectedStates([]);
    setMinAge('');
    setMaxAge('');
    setMaxIncome('');
    setEligibilitySummary('');
    setProcedureText('');
    setSourceUrl('');
    setDeadline('');
    setVerificationStatus('verified');
  };

  const toggleStateCode = (code: string) => {
    setSelectedStates((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const today = new Date().toISOString().slice(0, 10);
    const computedSlug =
      slug.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const steps = procedureText
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean);

    try {
      if (tab === 'schemes') {
        await adminSaveScheme({
          id: editingId ?? undefined,
          slug: computedSlug,
          title,
          short_summary: shortSummary,
          description,
          benefits,
          category_id: categoryId || categories[0]?.id,
          government_level: govLevel,
          is_pan_india: isPanIndia,
          state_id:
            !isPanIndia && selectedStates[0]
              ? states.find((s) => s.code === selectedStates[0])?.id ?? null
              : null,
          applicable_state_codes: isPanIndia ? [] : selectedStates,
          min_age: minAge ? Number(minAge) : null,
          max_age: maxAge ? Number(maxAge) : null,
          max_annual_income: maxIncome ? Number(maxIncome) : null,
          eligibility_summary: eligibilitySummary,
          application_procedure: steps,
          source_url: sourceUrl,
          last_verified_date: today,
          verification_status: verificationStatus,
          status: 'active',
          application_deadline: deadline || null,
        });
      } else if (tab === 'scholarships') {
        await adminSaveScholarship({
          id: editingId ?? undefined,
          slug: computedSlug,
          title,
          provider: provider || 'Government Department',
          short_summary: shortSummary,
          description,
          financial_benefits: benefits,
          education_levels: educationLevelsText
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          eligible_courses: ['General / Technical'],
          academic_requirements: academicReq || 'As per official portal',
          eligibility_summary: eligibilitySummary,
          government_level: govLevel,
          is_pan_india: isPanIndia,
          state_id:
            !isPanIndia && selectedStates[0]
              ? states.find((s) => s.code === selectedStates[0])?.id ?? null
              : null,
          applicable_state_codes: isPanIndia ? [] : selectedStates,
          min_age: minAge ? Number(minAge) : null,
          max_age: maxAge ? Number(maxAge) : null,
          max_annual_income: maxIncome ? Number(maxIncome) : null,
          application_deadline: deadline || null,
          application_procedure: steps,
          source_url: sourceUrl,
          last_verified_date: today,
          verification_status: verificationStatus,
          status: 'active',
        });
      } else if (tab === 'skills') {
        await adminSaveSkillProgram({
          id: editingId ?? undefined,
          slug: computedSlug,
          title,
          category: skillCategory,
          short_summary: shortSummary,
          description,
          skills_taught: benefits
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          training_provider: provider || 'Skill India / NSDC',
          training_duration: duration,
          fee_details: feeDetails,
          is_free: feeDetails.toLowerCase().includes('free'),
          eligibility_summary: eligibilitySummary,
          min_age: minAge ? Number(minAge) : null,
          max_age: maxAge ? Number(maxAge) : null,
          min_education: academicReq || null,
          government_level: govLevel,
          is_pan_india: isPanIndia,
          state_id:
            !isPanIndia && selectedStates[0]
              ? states.find((s) => s.code === selectedStates[0])?.id ?? null
              : null,
          applicable_state_codes: isPanIndia ? [] : selectedStates,
          available_districts: [],
          available_locations: ['Accredited Training Centres'],
          registration_details: 'Register on official portal',
          application_procedure: steps,
          source_url: sourceUrl,
          last_verified_date: today,
          verification_status: verificationStatus,
          status: 'active',
        });
      }

      setFeedback('Record saved successfully to Supabase PostgreSQL!');
      resetForm();
      await loadAdminCatalog();
      await refreshCatalog();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to save record.');
    }
  };

  const handleVerify = async (type: OpportunityType, id: string) => {
    try {
      await adminMarkVerified(type, id);
      setFeedback('Record marked verified with today’s date.');
      await loadAdminCatalog();
      await refreshCatalog();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleArchiveOrDelete = async (
    type: OpportunityType,
    id: string,
    mode: 'archive' | 'delete'
  ) => {
    try {
      await adminArchiveOrDeleteOpportunity(type, id, mode);
      setFeedback(mode === 'archive' ? 'Record archived.' : 'Record deleted.');
      await loadAdminCatalog();
      await refreshCatalog();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleUploadFormPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supportTargetId) return;
    try {
      const { path, publicUrl } = await uploadOfficialFormFile(file, supportTargetId);
      await adminAddApplicationLink({
        opportunity_type: supportType,
        opportunity_id: supportTargetId,
        label: `Official Form (${file.name})`,
        link_type: 'download_form',
        url: publicUrl,
        storage_path: path,
      });
      setFeedback(`Uploaded ${file.name} to Supabase Storage and linked to opportunity.`);
      await loadAdminCatalog();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const supportTargets =
    supportType === 'scheme'
      ? allSchemes
      : supportType === 'scholarship'
        ? allScholarships
        : allSkills;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-900 px-3 py-1 text-xs font-bold text-white">
            Admin Role: {adminRole.role}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            PovertyBridge Admin & Verification Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage verified schemes, scholarships, skill programs, eligibility rules, documents,
            official links, and deadlines.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ['schemes', 'Welfare Schemes'],
            ['scholarships', 'Scholarships'],
            ['skills', 'Skill Programs'],
            ['support', 'Documents, Links, Contacts & Rules'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTab(key);
              resetForm();
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold cursor-pointer ${
              tab === key
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-sky-200 text-slate-700 hover:bg-sky-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== 'support' ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Create / Edit Form */}
          <form onSubmit={handleSaveRecord} className="pb-card p-6 lg:col-span-5 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Plus className="h-5 w-5 text-emerald-700" />
              {editingId ? 'Edit Record' : `Add New ${tab.slice(0, -1)}`}
            </h2>

            <input
              required
              type="text"
              placeholder="Official Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="URL Slug (auto-generated if blank)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="text"
              placeholder="Short Summary *"
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Full Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder={
                tab === 'skills'
                  ? 'Skills Taught (comma-separated) *'
                  : 'Benefits / Financial Assistance *'
              }
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />

            {tab === 'schemes' && (
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}

            {tab === 'scholarships' && (
              <>
                <input
                  type="text"
                  placeholder="Provider / Ministry"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Education Levels (comma-separated)"
                  value={educationLevelsText}
                  onChange={(e) => setEducationLevelsText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Academic Requirements"
                  value={academicReq}
                  onChange={(e) => setAcademicReq(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </>
            )}

            {tab === 'skills' && (
              <>
                <select
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Training Provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Fee Details"
                    value={feeDetails}
                    onChange={(e) => setFeeDetails(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-2">
              <select
                value={govLevel}
                onChange={(e) => setGovLevel(e.target.value as GovernmentLevel)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="central">Central Government</option>
                <option value="state">State / UT Government</option>
              </select>

              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="verified">Verified</option>
                <option value="sample_pending_verification">Sample (Pending)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isPanIndia}
                onChange={(e) => setIsPanIndia(e.target.checked)}
              />
              Applicable Pan-India (All 28 States & 8 UTs)
            </label>

            {!isPanIndia && (
              <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2">
                <p className="mb-1 text-[11px] font-bold text-slate-500">
                  Select Applicable States / UTs:
                </p>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {states.map((st) => (
                    <label key={st.code} className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={selectedStates.includes(st.code)}
                        onChange={() => toggleStateCode(st.code)}
                      />
                      <span>{st.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="Min Age"
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Max Age"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Max Income ₹"
                value={maxIncome}
                onChange={(e) => setMaxIncome(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Eligibility Summary *"
              value={eligibilitySummary}
              onChange={(e) => setEligibilitySummary(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Application Steps (one step per line)"
              value={procedureText}
              onChange={(e) => setProcedureText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="url"
                placeholder="Official Source URL *"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="date"
                aria-label="Application Deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="pb-btn-primary flex-1">
                {editingId ? 'Update Record' : 'Publish Record'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="pb-btn-secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Existing Records Table */}
          <div className="pb-card p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">
              Published & Draft Records
            </h2>
            <div className="mt-4 space-y-3">
              {(tab === 'schemes'
                ? allSchemes
                : tab === 'scholarships'
                  ? allScholarships
                  : allSkills
              ).map((item) => {
                const oppType: OpportunityType =
                  tab === 'schemes'
                    ? 'scheme'
                    : tab === 'scholarships'
                      ? 'scholarship'
                      : 'skill_program';
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        Status: <strong>{item.status}</strong> • Verification:{' '}
                        <strong>{item.verification_status}</strong> • Verified:{' '}
                        {item.last_verified_date}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleVerify(oppType, item.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-200 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Verified
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchiveOrDelete(oppType, item.id, 'archive')}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchiveOrDelete(oppType, item.id, 'delete')}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-900 hover:bg-rose-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Support Metadata: Documents, Contacts, Official Links/Forms, Tutorials, Eligibility Rules */
        <div className="pb-card mt-6 p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">
              Opportunity Type
              <select
                value={supportType}
                onChange={(e) => {
                  setSupportType(e.target.value as OpportunityType);
                  setSupportTargetId('');
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal"
              >
                <option value="scheme">Welfare Scheme</option>
                <option value="scholarship">Scholarship</option>
                <option value="skill_program">Skill Program</option>
              </select>
            </label>

            <label className="text-xs font-bold text-slate-700">
              Select Opportunity *
              <select
                value={supportTargetId}
                onChange={(e) => setSupportTargetId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal"
              >
                <option value="">Choose record...</option>
                {supportTargets.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Add Document */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Add Required Document</h3>
              <input
                type="text"
                placeholder="Document Name (e.g., Aadhaar Card)"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Purpose / Notes"
                value={docDesc}
                onChange={(e) => setDocDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!supportTargetId || !docName}
                onClick={async () => {
                  await adminAddDocument({
                    opportunity_type: supportType,
                    opportunity_id: supportTargetId,
                    document_name: docName,
                    description: docDesc || null,
                    is_mandatory: true,
                  });
                  setDocName('');
                  setDocDesc('');
                  setFeedback('Document added.');
                  await loadAdminCatalog();
                }}
                className="pb-btn-primary !py-2 !text-xs"
              >
                Add Document
              </button>
            </div>

            {/* Add Official Link or Upload Form PDF */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                Add Official Link or Upload Official Form (Supabase Storage)
              </h3>
              <input
                type="text"
                placeholder="Link Label"
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Official .gov.in / .nic.in URL"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!supportTargetId || !linkLabel || !linkUrl}
                  onClick={async () => {
                    await adminAddApplicationLink({
                      opportunity_type: supportType,
                      opportunity_id: supportTargetId,
                      label: linkLabel,
                      link_type: 'application_portal',
                      url: linkUrl,
                    });
                    setLinkLabel('');
                    setLinkUrl('');
                    setFeedback('Application link added.');
                    await loadAdminCatalog();
                  }}
                  className="pb-btn-primary !py-2 !text-xs"
                >
                  Add Link
                </button>
                <label className="pb-btn-secondary !py-2 !text-xs">
                  <FileUp className="h-4 w-4" />
                  <span>Upload PDF Form</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    disabled={!supportTargetId}
                    onChange={handleUploadFormPdf}
                  />
                </label>
              </div>
            </div>

            {/* Add Contact */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Add Department Contact</h3>
              <input
                type="text"
                placeholder="Department Name"
                value={contactDept}
                onChange={(e) => setContactDept(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Verified Helpline (optional)"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Official Support Portal URL"
                value={contactPortal}
                onChange={(e) => setContactPortal(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!supportTargetId || !contactDept}
                onClick={async () => {
                  await adminAddContact({
                    opportunity_type: supportType,
                    opportunity_id: supportTargetId,
                    department_name: contactDept,
                    helpline_number: contactPhone || null,
                    email: null,
                    office_address: null,
                    support_portal_url: contactPortal || null,
                  });
                  setContactDept('');
                  setContactPhone('');
                  setContactPortal('');
                  setFeedback('Contact added.');
                  await loadAdminCatalog();
                }}
                className="pb-btn-primary !py-2 !text-xs"
              >
                Save Contact
              </button>
            </div>

            {/* Add Tutorial & Eligibility Rule */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                Add Verified Tutorial or Eligibility Rule Note
              </h3>
              <input
                type="text"
                placeholder="Tutorial Title"
                value={tutorialTitle}
                onChange={(e) => setTutorialTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Verified Tutorial Video URL"
                value={tutorialUrl}
                onChange={(e) => setTutorialUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!supportTargetId || !tutorialTitle || !tutorialUrl}
                onClick={async () => {
                  await adminAddTutorial({
                    opportunity_type: supportType,
                    opportunity_id: supportTargetId,
                    title: tutorialTitle,
                    video_url: tutorialUrl,
                    language: 'en',
                    source_name: 'Official Portal',
                    duration_label: null,
                  });
                  setTutorialTitle('');
                  setTutorialUrl('');
                  setFeedback('Tutorial added.');
                  await loadAdminCatalog();
                }}
                className="pb-btn-secondary !py-2 !text-xs"
              >
                Add Tutorial Link
              </button>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <input
                  type="text"
                  placeholder="Rule Notes (for eligibility engine)"
                  value={ruleNotes}
                  onChange={(e) => setRuleNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={!supportTargetId || !ruleNotes}
                  onClick={async () => {
                    await adminUpsertEligibilityRule({
                      opportunity_type: supportType,
                      opportunity_id: supportTargetId,
                      min_age: null,
                      max_age: null,
                      max_annual_income: null,
                      required_gender: 'any',
                      allowed_occupations: [],
                      allowed_education_levels: [],
                      requires_bpl: false,
                      requires_disability: false,
                      requires_rural: null,
                      applicable_state_codes: [],
                      rule_notes: ruleNotes,
                    });
                    setRuleNotes('');
                    setFeedback('Eligibility rule added.');
                    await loadAdminCatalog();
                  }}
                  className="pb-btn-primary !py-2 !text-xs"
                >
                  <ShieldCheck className="h-4 w-4" /> Add Eligibility Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
