import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SpeakButton } from './SpeakButton';
import type { EligibilityEvaluation, OpportunityType, VerificationStatus } from '../types/database';

interface OpportunityCardProps {
  opportunityType: OpportunityType;
  id: string;
  slug: string;
  title: string;
  shortSummary: string;
  badgeText: string;
  governmentLevel: 'central' | 'state';
  applicableStateCodes: string[];
  isPanIndia: boolean;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  deadline?: string | null;
  officialUrl: string;
  evaluation?: EligibilityEvaluation;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunityType,
  id,
  slug,
  title,
  shortSummary,
  badgeText,
  governmentLevel,
  applicableStateCodes,
  isPanIndia,
  lastVerifiedDate,
  verificationStatus,
  deadline,
  officialUrl,
  evaluation,
}) => {
  const { isSaved, toggleSave, t } = useApp();
  const saved = isSaved(opportunityType, id);

  const detailPath =
    opportunityType === 'scheme'
      ? `/schemes/${slug}`
      : opportunityType === 'scholarship'
        ? `/scholarships/${slug}`
        : `/skills/${slug}`;

  const handleSave = async () => {
    try {
      await toggleSave(opportunityType, id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Please sign in to save opportunities.');
    }
  };

  return (
    <article className="pb-card flex flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                governmentLevel === 'central'
                  ? 'bg-sky-100 text-sky-900'
                  : 'bg-emerald-100 text-emerald-900'
              }`}
            >
              {governmentLevel === 'central' ? t('centralScheme') : t('stateScheme')}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {badgeText}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? t('savedOpportunity') : t('saveOpportunity')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              saved
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
            }`}
          >
            {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            <span>{saved ? t('savedOpportunity') : t('saveOpportunity')}</span>
          </button>
        </div>

        <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
          <Link to={detailPath} className="hover:text-emerald-700">
            {title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">{shortSummary}</p>

        {/* Eligibility pill when evaluated */}
        {evaluation && (
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                evaluation.category === 'potentially_eligible'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : evaluation.category === 'additional_info_required'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {evaluation.category === 'potentially_eligible'
                ? t('potentiallyEligible')
                : evaluation.category === 'additional_info_required'
                  ? t('additionalInfoRequired')
                  : t('doesNotMatch')}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-sky-600" />
            {isPanIndia || applicableStateCodes.length === 0
              ? 'All India'
              : applicableStateCodes.join(', ')}
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {verificationStatus === 'verified' ? 'Verified' : 'Sample (Pending)'}: {lastVerifiedDate}
          </span>
          {deadline && (
            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
              <Calendar className="h-3.5 w-3.5" />
              Deadline: {deadline}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={detailPath} className="pb-btn-primary !px-3.5 !py-2 !text-xs flex-1">
            {t('viewDetails')}
          </Link>
          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pb-btn-secondary !px-3 !py-2 !text-xs"
          >
            <span>{t('visitOfficialSite')}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <SpeakButton text={`${title}. ${shortSummary}`} compact />
        </div>
      </div>
    </article>
  );
};
