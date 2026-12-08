import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Phone,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  ApplicationLink,
  ApplicationStatus,
  EligibilityEvaluation,
  OpportunityType,
  SchemeContact,
  SchemeDocument,
  TutorialResource,
} from '../types/database';

interface ApplicationAssistancePanelProps {
  opportunityType: OpportunityType;
  opportunityId: string;
  title: string;
  steps: string[];
  documents: SchemeDocument[];
  links: ApplicationLink[];
  contacts: SchemeContact[];
  tutorials: TutorialResource[];
  sourceUrl: string;
  deadline?: string | null;
  evaluation: EligibilityEvaluation;
}

export const ApplicationAssistancePanel: React.FC<ApplicationAssistancePanelProps> = ({
  opportunityType,
  opportunityId,
  title,
  steps,
  documents,
  links,
  contacts,
  tutorials,
  sourceUrl,
  deadline,
  evaluation,
}) => {
  const { user, isSaved, toggleSave, applications, updateApplicationProgress, t } = useApp();
  const saved = isSaved(opportunityType, opportunityId);

  const existingApp = applications.find(
    (a) => a.opportunity_type === opportunityType && a.opportunity_id === opportunityId
  );

  const [showEligibility, setShowEligibility] = useState(true);
  const [showDocuments, setShowDocuments] = useState(true);
  const [appStatus, setAppStatus] = useState<ApplicationStatus>(existingApp?.status ?? 'saved');
  const [checkedDocs, setCheckedDocs] = useState<string[]>(
    existingApp?.checklist_completed_docs ?? []
  );
  const [refNumber, setRefNumber] = useState(existingApp?.reference_number ?? '');
  const [savingTrack, setSavingTrack] = useState(false);
  const [trackMessage, setTrackMessage] = useState<string | null>(null);

  const primaryWebsite =
    links.find((l) => l.link_type === 'application_portal')?.url ||
    links.find((l) => l.link_type === 'official_website')?.url ||
    sourceUrl;

  const downloadableForms = links.filter(
    (l) => l.link_type === 'download_form' || l.link_type === 'guidelines_pdf'
  );

  const handleToggleDoc = (docName: string) => {
    setCheckedDocs((prev) =>
      prev.includes(docName) ? prev.filter((d) => d !== docName) : [...prev, docName]
    );
  };

  const handleSaveToggle = async () => {
    try {
      await toggleSave(opportunityType, opportunityId);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Please sign in to save.');
    }
  };

  const handleSaveTracking = async () => {
    setSavingTrack(true);
    setTrackMessage(null);
    try {
      await updateApplicationProgress({
        opportunityType,
        opportunityId,
        opportunityTitle: title,
        status: appStatus,
        checklistCompletedDocs: checkedDocs,
        referenceNumber: refNumber || null,
        deadlineDate: deadline || null,
      });
      setTrackMessage('Application progress and document checklist saved to your dashboard.');
    } catch (err) {
      setTrackMessage(err instanceof Error ? err.message : 'Sign in to track progress.');
    } finally {
      setSavingTrack(false);
    }
  };

  return (
    <section
      aria-label="Application Assistance"
      className="mt-8 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-sky-50/70 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Application Assistance & Checklist</h2>
          <p className="text-sm text-slate-600">
            Follow these verified steps and apply only through official government portals.
          </p>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowEligibility((prev) => !prev)}
            className="pb-btn-secondary !py-2 !text-xs"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <span>{t('checkEligibility')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDocuments((prev) => !prev)}
            className="pb-btn-secondary !py-2 !text-xs"
          >
            <FileText className="h-4 w-4 text-sky-700" />
            <span>{t('viewDocuments')}</span>
          </button>

          <a
            href={primaryWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="pb-btn-primary !py-2 !text-xs"
          >
            <span>{t('visitOfficialSite')}</span>
            <ExternalLink className="h-4 w-4" />
          </a>

          {downloadableForms.map((form) => (
            <a
              key={form.id}
              href={form.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pb-btn-secondary !py-2 !text-xs"
            >
              <Download className="h-4 w-4" />
              <span>{form.label || t('downloadForm')}</span>
            </a>
          ))}

          {tutorials.map((tut) => (
            <a
              key={tut.id}
              href={tut.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="pb-btn-secondary !py-2 !text-xs"
            >
              <PlayCircle className="h-4 w-4 text-emerald-700" />
              <span>{tut.title || t('watchTutorial')}</span>
            </a>
          ))}

          <button
            type="button"
            onClick={handleSaveToggle}
            className="pb-btn-secondary !py-2 !text-xs"
          >
            {saved ? (
              <BookmarkCheck className="h-4 w-4 text-emerald-700" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            <span>{saved ? t('savedOpportunity') : t('saveOpportunity')}</span>
          </button>
        </div>
      </div>

      {/* Live Eligibility Check Breakdown */}
      {showEligibility && (
        <div className="mt-5 rounded-xl border border-sky-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">Your Eligibility Assessment</h3>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                evaluation.category === 'potentially_eligible'
                  ? 'bg-emerald-100 text-emerald-900'
                  : evaluation.category === 'additional_info_required'
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-slate-200 text-slate-800'
              }`}
            >
              {evaluation.category === 'potentially_eligible'
                ? t('potentiallyEligible')
                : evaluation.category === 'additional_info_required'
                  ? t('additionalInfoRequired')
                  : t('doesNotMatch')}
            </span>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {evaluation.matchedReasons.length > 0 && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
                <strong className="block mb-1">Matched Criteria</strong>
                <ul className="list-disc pl-4 space-y-1">
                  {evaluation.matchedReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluation.missingInfoReasons.length > 0 && (
              <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                <strong className="block mb-1">Additional Info Needed</strong>
                <ul className="list-disc pl-4 space-y-1">
                  {evaluation.missingInfoReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluation.mismatchReasons.length > 0 && (
              <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-900">
                <strong className="block mb-1">Criteria Mismatch</strong>
                <ul className="list-disc pl-4 space-y-1">
                  {evaluation.mismatchReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">{evaluation.disclaimer}</p>
        </div>
      )}

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        {/* Step-by-Step Procedure */}
        <div className="rounded-xl border border-sky-100 bg-white p-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ClipboardCheck className="h-5 w-5 text-emerald-700" />
            Step-by-Step Application Instructions
          </h3>
          <ol className="mt-3 space-y-2.5 text-sm text-slate-700">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Required Documents Checklist */}
        {showDocuments && (
          <div className="rounded-xl border border-sky-100 bg-white p-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <FileText className="h-5 w-5 text-sky-700" />
              Required Document Checklist
            </h3>
            {documents.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Refer to the official application portal for the latest document checklist.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {documents.map((doc) => {
                  const checked = checkedDocs.includes(doc.document_name);
                  return (
                    <li key={doc.id} className="flex items-start gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        id={`doc-${doc.id}`}
                        checked={checked}
                        onChange={() => handleToggleDoc(doc.document_name)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600"
                      />
                      <label htmlFor={`doc-${doc.id}`} className="cursor-pointer">
                        <span className="font-semibold text-slate-800">{doc.document_name}</span>
                        {doc.is_mandatory && (
                          <span className="ml-1.5 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                            Mandatory
                          </span>
                        )}
                        {doc.description && (
                          <span className="block text-xs text-slate-500">{doc.description}</span>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Contacts + Application Progress Tracker */}
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-sky-100 bg-white p-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Phone className="h-5 w-5 text-emerald-700" />
            Official Department Contact & Portal Links
          </h3>
          {contacts.length > 0 ? (
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              {contacts.map((c) => (
                <div key={c.id} className="rounded-lg bg-slate-50 p-3">
                  <p className="font-semibold text-slate-900">{c.department_name}</p>
                  {c.helpline_number && <p className="text-xs mt-1">Helpline: {c.helpline_number}</p>}
                  {c.email && <p className="text-xs">Email: {c.email}</p>}
                  {c.office_address && <p className="text-xs text-slate-600">{c.office_address}</p>}
                  {c.support_portal_url && (
                    <a
                      href={c.support_portal_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                    >
                      Official Support Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              Use the official portal link above to view regional helpdesk details.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-sky-100 bg-white p-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-sky-700" />
            Track Your Application Progress
          </h3>
          {user ? (
            <div className="mt-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Current Status
                  <select
                    value={appStatus}
                    onChange={(e) => setAppStatus(e.target.value as ApplicationStatus)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="saved">Saved for Later</option>
                    <option value="preparing_documents">Preparing Documents</option>
                    <option value="submitted">Submitted on Official Portal</option>
                    <option value="under_review">Under Department Review</option>
                    <option value="approved">Approved / Sanctioned</option>
                    <option value="needs_attention">Needs Attention</option>
                  </select>
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Reference / Application ID (Optional)
                  <input
                    type="text"
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    placeholder="e.g., NSP2026..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <button
                type="button"
                disabled={savingTrack}
                onClick={handleSaveTracking}
                className="pb-btn-primary !py-2 !text-xs"
              >
                {savingTrack ? 'Saving...' : 'Save Application Progress'}
              </button>
              {trackMessage && <p className="text-xs font-medium text-emerald-700">{trackMessage}</p>}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Sign in or register to save your document checklist progress and track application
              milestones on your personal dashboard.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
