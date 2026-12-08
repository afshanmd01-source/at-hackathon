import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, GraduationCap, IndianRupee, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateSingleOpportunity } from '../engine/eligibilityEngine';
import { SpeakButton } from '../components/SpeakButton';
import { ApplicationAssistancePanel } from '../components/ApplicationAssistancePanel';

export const ScholarshipDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { scholarships, profile, selectedState, recordViewed } = useApp();

  const scholarship = scholarships.find((s) => s.slug === slug);

  useEffect(() => {
    if (scholarship) {
      recordViewed('scholarship', scholarship.id, scholarship.title);
    }
  }, [scholarship, recordViewed]);

  if (!scholarship) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Scholarship Not Found</h1>
        <Link to="/scholarships" className="pb-btn-primary mt-5">
          Back to Scholarships
        </Link>
      </main>
    );
  }

  const evaluation = evaluateSingleOpportunity(
    'scholarship',
    scholarship,
    profile ?? {},
    selectedState
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/scholarships"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Scholarship Finder
      </Link>

      <div className="pb-card mt-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
                {scholarship.provider}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Verified: {scholarship.last_verified_date}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {scholarship.title}
            </h1>
          </div>

          <SpeakButton
            text={`${scholarship.title}. Financial benefits: ${scholarship.financial_benefits}. Eligibility: ${scholarship.eligibility_summary}`}
          />
        </div>

        <p className="mt-4 text-base leading-relaxed text-slate-700">{scholarship.description}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <IndianRupee className="h-4 w-4" /> Financial Assistance
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scholarship.financial_benefits}
            </p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <GraduationCap className="h-4 w-4" /> Education Levels
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scholarship.education_levels.join(', ')}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <BookOpen className="h-4 w-4" /> Academic Criteria
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scholarship.academic_requirements}
            </p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <Calendar className="h-4 w-4" /> Application Deadline
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scholarship.application_deadline ?? 'Check Portal Cycle'}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-sky-100 bg-sky-50/40 p-5">
          <h2 className="text-base font-bold text-slate-900">Eligibility & Covered Courses</h2>
          <p className="mt-2 text-sm text-slate-800">{scholarship.eligibility_summary}</p>
          <p className="mt-2 text-xs font-semibold text-slate-600">
            Courses: {scholarship.eligible_courses.join(' • ')}
          </p>
        </div>

        <ApplicationAssistancePanel
          opportunityType="scholarship"
          opportunityId={scholarship.id}
          title={scholarship.title}
          steps={scholarship.application_procedure}
          documents={scholarship.documents ?? []}
          links={scholarship.links ?? []}
          contacts={scholarship.contacts ?? []}
          tutorials={scholarship.tutorials ?? []}
          sourceUrl={scholarship.source_url}
          deadline={scholarship.application_deadline}
          evaluation={evaluation}
        />
      </div>
    </main>
  );
};
