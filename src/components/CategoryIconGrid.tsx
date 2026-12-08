import React from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  GraduationCap,
  HeartHandshake,
  Home,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Users,
  Utensils,
  Wallet,
  Wrench,
} from 'lucide-react';

interface IconTile {
  label: string;
  sublabel: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  colorClass: string;
}

const TILES: IconTile[] = [
  {
    label: 'Education',
    sublabel: 'Scholarships',
    to: '/scholarships',
    icon: GraduationCap,
    colorClass: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Healthcare',
    sublabel: 'Medical Cover',
    to: '/schemes?category=healthcare-assistance',
    icon: Stethoscope,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    label: 'Agriculture',
    sublabel: 'Farmer Aid',
    to: '/schemes?category=agriculture-farmers',
    icon: Sprout,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    label: 'Financial Aid',
    sublabel: 'Loans & Tools',
    to: '/schemes?category=financial-assistance',
    icon: Wallet,
    colorClass: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Women Welfare',
    sublabel: 'Grants & LPG',
    to: '/schemes?category=women-empowerment',
    icon: HeartHandshake,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    label: 'Senior Citizens',
    sublabel: 'Pension Support',
    to: '/schemes?category=senior-citizen-welfare',
    icon: Users,
    colorClass: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Skill Training',
    sublabel: 'Free Courses',
    to: '/skills',
    icon: Wrench,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    label: 'Housing',
    sublabel: 'Pucca Homes',
    to: '/schemes?category=housing-assistance',
    icon: Home,
    colorClass: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Disability Aid',
    sublabel: 'UDID & Pension',
    to: '/schemes?category=disability-support',
    icon: Accessibility,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    label: 'Food & Ration',
    sublabel: 'NFSA / ONORC',
    to: '/schemes?category=food-basic-needs',
    icon: Utensils,
    colorClass: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Social Security',
    sublabel: 'e-Shram Cover',
    to: '/schemes?category=social-security',
    icon: ShieldCheck,
    colorClass: 'bg-emerald-100 text-emerald-800',
  },
];

export const CategoryIconGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {TILES.map((tile) => {
        const Icon = tile.icon;
        return (
          <Link
            key={tile.label}
            to={tile.to}
            className="pb-card flex flex-col items-center p-4 text-center hover:border-emerald-300"
          >
            <div
              className={`mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl ${tile.colorClass}`}
            >
              <Icon className="h-7 w-7" aria-hidden="true" />
            </div>
            <span className="text-sm font-bold text-slate-900">{tile.label}</span>
            <span className="mt-0.5 text-xs text-slate-500">{tile.sublabel}</span>
          </Link>
        );
      })}
    </div>
  );
};
