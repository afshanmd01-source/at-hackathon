import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, HandHeart, Lock, Mail, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-sky-100 bg-slate-900 text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <HandHeart className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">PovertyBridge</h3>
              <p className="text-xs text-emerald-300">
                Discover Support. Access Opportunities. Build a Better Future.
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Dedicated to United Nations Sustainable Development Goal 1 (No Poverty), PovertyBridge
            helps citizens across all 28 States and 8 Union Territories of India discover verified
            Central and State welfare schemes, scholarships, and skill training programs.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Official Portal Links Only
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1">
              <Lock className="h-3.5 w-3.5 text-sky-400" />
              Privacy-First & RLS Protected
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <Link to="/schemes" className="hover:text-emerald-300">
                Government Welfare Schemes
              </Link>
            </li>
            <li>
              <Link to="/scholarships" className="hover:text-emerald-300">
                Scholarship Finder
              </Link>
            </li>
            <li>
              <Link to="/skills" className="hover:text-emerald-300">
                Skill Development Programs
              </Link>
            </li>
            <li>
              <Link to="/eligibility" className="hover:text-emerald-300">
                Smart Eligibility Checker
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-emerald-300">
                User Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">
            About, Privacy & Official Portals
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <a
                href="https://www.myscheme.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-300"
              >
                myScheme National Portal <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href="https://scholarships.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-300"
              >
                National Scholarship Portal <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href="https://www.skillindiadigital.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-300"
              >
                Skill India Digital Hub <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href="https://www.india.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-300"
              >
                National Portal of India <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li className="pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" />
                Privacy: Only necessary eligibility fields are stored per user via Supabase RLS.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-950/60 py-4 text-center text-xs text-slate-400">
        PovertyBridge is an informational discovery platform. Always submit official applications and
        documents exclusively on verified government portals (.gov.in / .nic.in).
      </div>
    </footer>
  );
};
