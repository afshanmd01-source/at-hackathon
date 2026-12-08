import type { SchemeCategory } from '../types/database';

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  {
    id: 'cat-agriculture',
    slug: 'agriculture-farmers',
    name: 'Agriculture and Farmers',
    description: 'Income support, crop insurance, seeds, and irrigation assistance for farmers.',
    icon_name: 'Sprout',
    display_order: 1,
  },
  {
    id: 'cat-women',
    slug: 'women-empowerment',
    name: 'Women Empowerment',
    description: 'Financial independence, maternal care, clean cooking fuel, and girl child savings.',
    icon_name: 'HeartHandshake',
    display_order: 2,
  },
  {
    id: 'cat-senior',
    slug: 'senior-citizen-welfare',
    name: 'Senior Citizen Welfare',
    description: 'Monthly pension, assistive devices, and dignity support for elderly citizens.',
    icon_name: 'Users',
    display_order: 3,
  },
  {
    id: 'cat-healthcare',
    slug: 'healthcare-assistance',
    name: 'Healthcare Assistance',
    description: 'Free hospitalization cover, maternal health support, and medical insurance.',
    icon_name: 'Stethoscope',
    display_order: 4,
  },
  {
    id: 'cat-housing',
    slug: 'housing-assistance',
    name: 'Housing Assistance',
    description: 'Subsidies and grants to build safe, permanent homes in rural and urban India.',
    icon_name: 'Home',
    display_order: 5,
  },
  {
    id: 'cat-financial',
    slug: 'financial-assistance',
    name: 'Financial Assistance',
    description: 'Micro-loans, artisan toolkits, and self-employment credit without collateral.',
    icon_name: 'Wallet',
    display_order: 6,
  },
  {
    id: 'cat-social-security',
    slug: 'social-security',
    name: 'Social Security',
    description: 'Affordable accident insurance, unorganized worker registration, and pension plans.',
    icon_name: 'ShieldCheck',
    display_order: 7,
  },
  {
    id: 'cat-disability',
    slug: 'disability-support',
    name: 'Disability Support',
    description: 'Monthly pension, UDID identity cards, and assistive aids for Persons with Disabilities.',
    icon_name: 'Accessibility',
    display_order: 8,
  },
  {
    id: 'cat-rural',
    slug: 'rural-development',
    name: 'Rural Development',
    description: 'Guaranteed rural wage employment and Self-Help Group livelihood missions.',
    icon_name: 'Trees',
    display_order: 9,
  },
  {
    id: 'cat-food',
    slug: 'food-basic-needs',
    name: 'Food and Basic Needs',
    description: 'Free foodgrains and portable ration card access across India.',
    icon_name: 'Utensils',
    display_order: 10,
  },
];

export const SKILL_CATEGORIES: string[] = [
  'Computer and Digital Literacy',
  'Electrical Training',
  'Electronics and Mobile Repair',
  'Tailoring and Fashion Design',
  'Agriculture and Farming Skills',
  'Welding and Manufacturing',
  'Entrepreneurship',
  'Communication Skills',
  'Vocational Training',
  'Government-sponsored Skill Development Programs',
];

export const EDUCATION_LEVEL_OPTIONS: string[] = [
  'No Formal Schooling',
  'School (Class 1-10)',
  'Pre-University / Class 11-12',
  'Diploma',
  'Undergraduate',
  'Postgraduate',
  'Professional Course',
];

export const OCCUPATION_OPTIONS: string[] = [
  'Student',
  'Farmer',
  'Agricultural Worker',
  'Daily Wage Worker',
  'Artisan / Craftsperson',
  'Self-Employed / Small Business',
  'Domestic Worker',
  'Street Vendor',
  'Salaried / Private Sector',
  'Homemaker',
  'Unemployed',
  'Senior Citizen / Retired',
];

