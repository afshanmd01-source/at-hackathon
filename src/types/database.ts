export type LanguageCode = 'en' | 'hi' | 'kn' | 'te' | 'ta';

export type GovernmentLevel = 'central' | 'state';

export type OpportunityType = 'scheme' | 'scholarship' | 'skill_program';

export type VerificationStatus =
  | 'verified'
  | 'sample_pending_verification'
  | 'archived';

export type OpportunityStatus = 'active' | 'expired' | 'draft';

export type ApplicationStatus =
  | 'saved'
  | 'preparing_documents'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'needs_attention';

export type EligibilityMatchCategory =
  | 'potentially_eligible'
  | 'additional_info_required'
  | 'does_not_match';

export interface StateUT {
  id: string;
  code: string;
  name: string;
  type: 'state' | 'union_territory';
  capital: string;
  region: string;
}

export interface District {
  id: string;
  state_id: string;
  name: string;
}

export interface SchemeCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  display_order: number;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string | null;
  date_of_birth: string | null;
  age: number | null;
  gender: 'female' | 'male' | 'other' | 'prefer_not_to_say' | null;
  state_id: string | null;
  district_id: string | null;
  education_level: string | null;
  course_stream: string | null;
  occupation: string | null;
  annual_family_income: number | null;
  preferred_language: LanguageCode;
  interests: string[];
  has_disability: boolean;
  is_bpl_card_holder: boolean;
  is_rural_resident: boolean | null;
  created_at?: string;
  updated_at?: string;
}

export interface EligibilityRule {
  id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  scheme_id?: string | null;
  min_age: number | null;
  max_age: number | null;
  max_annual_income: number | null;
  required_gender: 'female' | 'male' | 'any' | null;
  allowed_occupations: string[];
  allowed_education_levels: string[];
  requires_bpl: boolean;
  requires_disability: boolean;
  requires_rural: boolean | null;
  applicable_state_codes: string[];
  applicable_districts: string[];
  rule_notes: string | null;
}

export interface SchemeDocument {
  id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  document_name: string;
  description: string | null;
  is_mandatory: boolean;
  display_order: number;
}

export interface SchemeContact {
  id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  department_name: string;
  helpline_number: string | null;
  email: string | null;
  office_address: string | null;
  support_portal_url: string | null;
}

export interface ApplicationLink {
  id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  label: string;
  link_type:
    | 'official_website'
    | 'application_portal'
    | 'download_form'
    | 'guidelines_pdf';
  url: string;
  storage_path?: string | null;
  is_verified: boolean;
}

export interface TutorialResource {
  id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  title: string;
  video_url: string;
  language: string;
  source_name: string;
  duration_label: string | null;
}

export interface WelfareScheme {
  id: string;
  slug: string;
  title: string;
  short_summary: string;
  description: string;
  benefits: string;
  category_id: string;
  category_slug?: string;
  category_name?: string;
  government_level: GovernmentLevel;
  is_pan_india: boolean;
  state_id: string | null;
  applicable_state_codes: string[];
  min_age: number | null;
  max_age: number | null;
  max_annual_income: number | null;
  eligibility_summary: string;
  application_procedure: string[];
  source_url: string;
  last_verified_date: string;
  verification_status: VerificationStatus;
  status: OpportunityStatus;
  application_deadline: string | null;
  eligibility_rules?: EligibilityRule[];
  documents?: SchemeDocument[];
  contacts?: SchemeContact[];
  links?: ApplicationLink[];
  tutorials?: TutorialResource[];
}

export interface Scholarship {
  id: string;
  slug: string;
  title: string;
  provider: string;
  short_summary: string;
  description: string;
  financial_benefits: string;
  education_levels: string[];
  eligible_courses: string[];
  academic_requirements: string;
  eligibility_summary: string;
  government_level: GovernmentLevel;
  is_pan_india: boolean;
  state_id: string | null;
  applicable_state_codes: string[];
  min_age: number | null;
  max_age: number | null;
  max_annual_income: number | null;
  application_deadline: string | null;
  application_procedure: string[];
  source_url: string;
  last_verified_date: string;
  verification_status: VerificationStatus;
  status: OpportunityStatus;
  eligibility_rules?: EligibilityRule[];
  documents?: SchemeDocument[];
  contacts?: SchemeContact[];
  links?: ApplicationLink[];
  tutorials?: TutorialResource[];
}

export interface SkillProgram {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_summary: string;
  description: string;
  skills_taught: string[];
  training_provider: string;
  training_duration: string;
  fee_details: string;
  is_free: boolean;
  eligibility_summary: string;
  min_age: number | null;
  max_age: number | null;
  min_education: string | null;
  government_level: GovernmentLevel;
  is_pan_india: boolean;
  state_id: string | null;
  applicable_state_codes: string[];
  available_districts: string[];
  available_locations: string[];
  registration_details: string;
  application_procedure: string[];
  source_url: string;
  last_verified_date: string;
  verification_status: VerificationStatus;
  status: OpportunityStatus;
  eligibility_rules?: EligibilityRule[];
  documents?: SchemeDocument[];
  contacts?: SchemeContact[];
  links?: ApplicationLink[];
  tutorials?: TutorialResource[];
}

export interface SavedOpportunity {
  id: string;
  user_id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  notes: string | null;
  created_at: string;
}

export interface UserApplication {
  id: string;
  user_id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  opportunity_title: string;
  status: ApplicationStatus;
  checklist_completed_docs: string[];
  reference_number: string | null;
  notes: string | null;
  applied_date: string | null;
  deadline_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type: 'deadline' | 'recommendation' | 'application_update' | 'system';
  opportunity_type: OpportunityType | null;
  opportunity_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AdminRoleRecord {
  id: string;
  user_id: string;
  role: 'super_admin' | 'verifier' | 'editor';
  created_at: string;
}

export interface EligibilityEvaluation {
  opportunityType: OpportunityType;
  opportunityId: string;
  title: string;
  shortSummary: string;
  governmentLevel: GovernmentLevel;
  category: EligibilityMatchCategory;
  score: number;
  matchedReasons: string[];
  missingInfoReasons: string[];
  mismatchReasons: string[];
  disclaimer: string;
}
