import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, GraduationCap, IndianRupee, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateSingleOpportunity } from '../engine/eligibilityEngine';
import { SpeakButton } from '../components/SpeakButton';
import { ApplicationAssistancePanel } from '../components/ApplicationAssistancePanel';

export const SkillDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { skillPrograms, profile, selectedState, recordViewed } = useApp();

  const program = skillPrograms.find((sk) => sk.slug === slug);

  useEffect(() => {
    if (program) {
      recordViewed('skill_program', program.id, program.title);
    }
  }, [program, recordViewed]);

  if (!program) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Skill Program Not Found</h1>
        <Link to="/skills" className="pb-btn-primary mt-5">
          Back to Skill Programs
        </Link>
      </main>
    );
  }

  const evaluation = evaluateSingleOpportunity(
    'skill_program',
    program,
    profile ?? {},
    selectedState
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/skills"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Skill Development Programs
      </Link>

      <div className="pb-card mt-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                {program.category}
              </span>
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
                {program.training_provider}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Verified: {program.last_verified_date}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {program.title}
            </h1>
          </div>

          <SpeakButton
            text={`${program.title}. Duration: ${program.training_duration}. Fees: ${program.fee_details}. Skills taught: ${program.skills_taught.join(', ')}.`}
          />
        </div>

        <p className="mt-4 text-base leading-relaxed text-slate-700">{program.description}</p>

        {/* Key Metadata */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Clock className="h-4 w-4" /> Duration
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{program.training_duration}</p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <IndianRupee className="h-4 w-4" /> Fee / Free Info
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{program.fee_details}</p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <GraduationCap className="h-4 w-4" /> Min. Education & Age
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {program.min_education ?? 'Open'} • Ages {program.min_age ?? 14}–
              {program.max_age ?? 'Any'}
            </p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <MapPin className="h-4 w-4" /> Locations
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {program.available_locations.join(', ')}
            </p>
          </div>
        </div>

        {/* Skills Taught & Registration */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Wrench className="h-4 w-4 text-emerald-700" /> Skills Taught
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {program.skills_taught.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-white border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-5">
            <h2 className="text-base font-bold text-slate-900">Eligibility & Registration</h2>
            <p className="mt-2 text-sm text-slate-800">{program.eligibility_summary}</p>
            <p className="mt-2 text-xs text-slate-600">{program.registration_details}</p>
          </div>
        </div>

        <ApplicationAssistancePanel
          opportunityType="skill_program"
          opportunityId={program.id}
          title={program.title}
          steps={program.application_procedure}
          documents={program.documents ?? []}
          links={program.links ?? []}
          contacts={program.contacts ?? []}
          tutorials={program.tutorials ?? []}
          sourceUrl={program.source_url}
          evaluation={evaluation}
        />
      </div>
    </main>
  );
};
