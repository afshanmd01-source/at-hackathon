import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, IndianRupee, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateSingleOpportunity } from '../engine/eligibilityEngine';
import { SpeakButton } from '../components/SpeakButton';
import { ApplicationAssistancePanel } from '../components/ApplicationAssistancePanel';

export const SchemeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { schemes, profile, selectedState, states, recordViewed } = useApp();

  const scheme = schemes.find((s) => s.slug === slug);

  useEffect(() => {
    if (scheme) {
      recordViewed('scheme', scheme.id, scheme.title);
    }
  }, [scheme, recordViewed]);

  if (!scheme) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Scheme Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This scheme may belong to a different state filter or has been archived.
        </p>
        <Link to="/schemes" className="pb-btn-primary mt-5">
          Back to Welfare Schemes
        </Link>
      </main>
    );
  }

  const evaluation = evaluateSingleOpportunity('scheme', scheme, profile ?? {}, selectedState);
  const stateNames =
    scheme.is_pan_india || scheme.applicable_state_codes.length === 0
      ? 'All 28 States & 8 Union Territories of India'
      : scheme.applicable_state_codes
          .map((code) => states.find((st) => st.code === code)?.name ?? code)
          .join(', ');

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/schemes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Government Welfare Schemes
      </Link>

      <div className="pb-card mt-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                {scheme.government_level === 'central'
                  ? 'Central Government Scheme'
                  : 'State / UT Government Scheme'}
              </span>
              {scheme.category_name && (
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
                  {scheme.category_name}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Last verified: {scheme.last_verified_date}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {scheme.title}
            </h1>
          </div>

          <SpeakButton
            text={`${scheme.title}. ${scheme.description}. Benefits: ${scheme.benefits}. Eligibility: ${scheme.eligibility_summary}`}
          />
        </div>

        <p className="mt-4 text-base leading-relaxed text-slate-700">{scheme.description}</p>

        {/* Key Metadata Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Users className="h-4 w-4" /> Age Requirement
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scheme.min_age !== null || scheme.max_age !== null
                ? `${scheme.min_age ?? 0} to ${scheme.max_age ?? 'No upper'} years`
                : 'No fixed age limit'}
            </p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <IndianRupee className="h-4 w-4" /> Income Requirement
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scheme.max_annual_income !== null
                ? `Up to ₹${scheme.max_annual_income.toLocaleString('en-IN')} / year`
                : 'See department norms'}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <MapPin className="h-4 w-4" /> Applicable States
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{stateNames}</p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <Calendar className="h-4 w-4" /> Application Window
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {scheme.application_deadline ?? 'Open Year-Round / Ongoing'}
            </p>
          </div>
        </div>

        {/* Benefits & Eligibility Criteria */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-5">
            <h2 className="text-base font-bold text-emerald-950">Benefits Provided</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">{scheme.benefits}</p>
          </div>

          <div className="rounded-xl border border-sky-100 bg-sky-50/40 p-5">
            <h2 className="text-base font-bold text-sky-950">Eligibility Criteria</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              {scheme.eligibility_summary}
            </p>
            <a
              href={scheme.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
            >
              Official Source Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <ApplicationAssistancePanel
          opportunityType="scheme"
          opportunityId={scheme.id}
          title={scheme.title}
          steps={scheme.application_procedure}
          documents={scheme.documents ?? []}
          links={scheme.links ?? []}
          contacts={scheme.contacts ?? []}
          tutorials={scheme.tutorials ?? []}
          sourceUrl={scheme.source_url}
          deadline={scheme.application_deadline}
          evaluation={evaluation}
        />
      </div>
    </main>
  );
};
