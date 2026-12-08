-- PovertyBridge Database Schema (Phase 2)
-- Supports all 28 States and 8 Union Territories of India
-- Covers Welfare Schemes, Scholarships, Skill Programs, Eligibility Rules,
-- Application Assistance, User Profiles, Notifications, and Admin Governance.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. States & Union Territories (all 28 States + 8 UTs)
CREATE TABLE IF NOT EXISTS public.states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('state', 'union_territory')),
  capital TEXT NOT NULL,
  region TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Districts
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id UUID NOT NULL REFERENCES public.states(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (state_id, name)
);

CREATE INDEX IF NOT EXISTS idx_districts_state_id ON public.districts(state_id);

-- 3. Scheme Categories
CREATE TABLE IF NOT EXISTS public.scheme_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. User Profiles (private per user, linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  date_of_birth DATE,
  age INT CHECK (age IS NULL OR (age >= 0 AND age <= 120)),
  gender TEXT CHECK (gender IS NULL OR gender IN ('female', 'male', 'other', 'prefer_not_to_say')),
  state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  education_level TEXT,
  course_stream TEXT,
  occupation TEXT,
  annual_family_income NUMERIC(12, 2) CHECK (annual_family_income IS NULL OR annual_family_income >= 0),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'kn', 'te', 'ta')),
  interests TEXT[] NOT NULL DEFAULT '{}',
  has_disability BOOLEAN NOT NULL DEFAULT false,
  is_bpl_card_holder BOOLEAN NOT NULL DEFAULT false,
  is_rural_resident BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_state_id ON public.profiles(state_id);

-- 5. Admin Roles
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'verifier', 'editor')),
  assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Government Welfare Schemes
CREATE TABLE IF NOT EXISTS public.schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_summary TEXT NOT NULL,
  description TEXT NOT NULL,
  benefits TEXT NOT NULL,
  category_id UUID REFERENCES public.scheme_categories(id) ON DELETE SET NULL,
  government_level TEXT NOT NULL CHECK (government_level IN ('central', 'state')),
  is_pan_india BOOLEAN NOT NULL DEFAULT false,
  state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
  applicable_state_codes TEXT[] NOT NULL DEFAULT '{}',
  min_age INT CHECK (min_age IS NULL OR min_age >= 0),
  max_age INT CHECK (max_age IS NULL OR max_age <= 120),
  max_annual_income NUMERIC(12, 2),
  eligibility_summary TEXT NOT NULL,
  application_procedure TEXT[] NOT NULL DEFAULT '{}',
  source_url TEXT NOT NULL,
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('verified', 'sample_pending_verification', 'archived')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'draft')),
  application_deadline DATE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_schemes_category_id ON public.schemes(category_id);
CREATE INDEX IF NOT EXISTS idx_schemes_state_id ON public.schemes(state_id);
CREATE INDEX IF NOT EXISTS idx_schemes_gov_level ON public.schemes(government_level);
CREATE INDEX IF NOT EXISTS idx_schemes_status ON public.schemes(status);
CREATE INDEX IF NOT EXISTS idx_schemes_state_codes ON public.schemes USING GIN (applicable_state_codes);

-- 7. Educational Scholarships
CREATE TABLE IF NOT EXISTS public.scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  short_summary TEXT NOT NULL,
  description TEXT NOT NULL,
  financial_benefits TEXT NOT NULL,
  education_levels TEXT[] NOT NULL DEFAULT '{}',
  eligible_courses TEXT[] NOT NULL DEFAULT '{}',
  academic_requirements TEXT NOT NULL,
  eligibility_summary TEXT NOT NULL,
  government_level TEXT NOT NULL CHECK (government_level IN ('central', 'state')),
  is_pan_india BOOLEAN NOT NULL DEFAULT true,
  state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
  applicable_state_codes TEXT[] NOT NULL DEFAULT '{}',
  min_age INT,
  max_age INT,
  max_annual_income NUMERIC(12, 2),
  application_deadline DATE,
  application_procedure TEXT[] NOT NULL DEFAULT '{}',
  source_url TEXT NOT NULL,
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('verified', 'sample_pending_verification', 'archived')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'draft')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scholarships_state_id ON public.scholarships(state_id);
CREATE INDEX IF NOT EXISTS idx_scholarships_status ON public.scholarships(status);
CREATE INDEX IF NOT EXISTS idx_scholarships_state_codes ON public.scholarships USING GIN (applicable_state_codes);

-- 8. Skill Development Programs
CREATE TABLE IF NOT EXISTS public.skill_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  short_summary TEXT NOT NULL,
  description TEXT NOT NULL,
  skills_taught TEXT[] NOT NULL DEFAULT '{}',
  training_provider TEXT NOT NULL,
  training_duration TEXT NOT NULL,
  fee_details TEXT NOT NULL,
  is_free BOOLEAN NOT NULL DEFAULT true,
  eligibility_summary TEXT NOT NULL,
  min_age INT,
  max_age INT,
  min_education TEXT,
  government_level TEXT NOT NULL CHECK (government_level IN ('central', 'state')),
  is_pan_india BOOLEAN NOT NULL DEFAULT true,
  state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
  applicable_state_codes TEXT[] NOT NULL DEFAULT '{}',
  available_districts TEXT[] NOT NULL DEFAULT '{}',
  available_locations TEXT[] NOT NULL DEFAULT '{}',
  registration_details TEXT NOT NULL,
  application_procedure TEXT[] NOT NULL DEFAULT '{}',
  source_url TEXT NOT NULL,
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('verified', 'sample_pending_verification', 'archived')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'draft')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skill_programs_category ON public.skill_programs(category);
CREATE INDEX IF NOT EXISTS idx_skill_programs_state_id ON public.skill_programs(state_id);
CREATE INDEX IF NOT EXISTS idx_skill_programs_state_codes ON public.skill_programs USING GIN (applicable_state_codes);

-- 9. Structured Eligibility Rules (supports schemes, scholarships, and skill programs)
CREATE TABLE IF NOT EXISTS public.eligibility_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  min_age INT,
  max_age INT,
  max_annual_income NUMERIC(12, 2),
  required_gender TEXT CHECK (required_gender IS NULL OR required_gender IN ('female', 'male', 'any')),
  allowed_occupations TEXT[] NOT NULL DEFAULT '{}',
  allowed_education_levels TEXT[] NOT NULL DEFAULT '{}',
  requires_bpl BOOLEAN NOT NULL DEFAULT false,
  requires_disability BOOLEAN NOT NULL DEFAULT false,
  requires_rural BOOLEAN,
  applicable_state_codes TEXT[] NOT NULL DEFAULT '{}',
  applicable_districts TEXT[] NOT NULL DEFAULT '{}',
  rule_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_eligibility_rules_opp ON public.eligibility_rules(opportunity_type, opportunity_id);

-- 10. Required Documents
CREATE TABLE IF NOT EXISTS public.scheme_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  description TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scheme_documents_opp ON public.scheme_documents(opportunity_type, opportunity_id);

-- 11. Official Department / Provider Contacts
CREATE TABLE IF NOT EXISTS public.scheme_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  department_name TEXT NOT NULL,
  helpline_number TEXT,
  email TEXT,
  office_address TEXT,
  support_portal_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scheme_contacts_opp ON public.scheme_contacts(opportunity_type, opportunity_id);

-- 12. Official Application & Form Links
CREATE TABLE IF NOT EXISTS public.application_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  link_type TEXT NOT NULL CHECK (link_type IN ('official_website', 'application_portal', 'download_form', 'guidelines_pdf')),
  url TEXT NOT NULL,
  storage_path TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_application_links_opp ON public.application_links(opportunity_type, opportunity_id);

-- 13. Verified Tutorials
CREATE TABLE IF NOT EXISTS public.tutorials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  source_name TEXT NOT NULL,
  duration_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tutorials_opp ON public.tutorials(opportunity_type, opportunity_id);

-- 14. Saved Opportunities (Bookmarks)
CREATE TABLE IF NOT EXISTS public.saved_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, opportunity_type, opportunity_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_opportunities_user ON public.saved_opportunities(user_id);

-- 15. Application Progress Tracking
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID NOT NULL,
  opportunity_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'saved' CHECK (status IN ('saved', 'preparing_documents', 'submitted', 'under_review', 'approved', 'needs_attention')),
  checklist_completed_docs TEXT[] NOT NULL DEFAULT '{}',
  reference_number TEXT,
  notes TEXT,
  applied_date DATE,
  deadline_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, opportunity_type, opportunity_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_user ON public.applications(user_id);

-- 16. Notifications (Supabase Realtime enabled)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'system' CHECK (notification_type IN ('deadline', 'recommendation', 'application_update', 'system')),
  opportunity_type TEXT CHECK (opportunity_type IS NULL OR opportunity_type IN ('scheme', 'scholarship', 'skill_program')),
  opportunity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);
