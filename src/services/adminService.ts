import { supabase } from './supabaseClient';
import type {
  GovernmentLevel,
  OpportunityStatus,
  OpportunityType,
  VerificationStatus,
} from '../types/database';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase connection is required for administrator operations.');
  }
  return supabase;
}

export interface SchemeFormInput {
  id?: string;
  slug: string;
  title: string;
  short_summary: string;
  description: string;
  benefits: string;
  category_id: string;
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
}

export interface ScholarshipFormInput {
  id?: string;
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
}

export interface SkillProgramFormInput {
  id?: string;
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
}

export async function adminSaveScheme(input: SchemeFormInput) {
  const client = requireSupabase();
  if (input.id) {
    const { data, error } = await client
      .from('schemes')
      .update(input)
      .eq('id', input.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await client.from('schemes').insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function adminSaveScholarship(input: ScholarshipFormInput) {
  const client = requireSupabase();
  if (input.id) {
    const { data, error } = await client
      .from('scholarships')
      .update(input)
      .eq('id', input.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await client.from('scholarships').insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function adminSaveSkillProgram(input: SkillProgramFormInput) {
  const client = requireSupabase();
  if (input.id) {
    const { data, error } = await client
      .from('skill_programs')
      .update(input)
      .eq('id', input.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await client.from('skill_programs').insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function adminArchiveOrDeleteOpportunity(
  opportunityType: OpportunityType,
  id: string,
  mode: 'archive' | 'delete'
) {
  const client = requireSupabase();
  const table =
    opportunityType === 'scheme'
      ? 'schemes'
      : opportunityType === 'scholarship'
        ? 'scholarships'
        : 'skill_programs';

  if (mode === 'archive') {
    const { error } = await client
      .from(table)
      .update({ status: 'expired', verification_status: 'archived' })
      .eq('id', id);
    if (error) throw error;
    return;
  }

  const { error } = await client.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function adminMarkVerified(opportunityType: OpportunityType, id: string) {
  const client = requireSupabase();
  const table =
    opportunityType === 'scheme'
      ? 'schemes'
      : opportunityType === 'scholarship'
        ? 'scholarships'
        : 'skill_programs';

  const today = new Date().toISOString().slice(0, 10);
  const { error } = await client
    .from(table)
    .update({
      verification_status: 'verified',
      last_verified_date: today,
    })
    .eq('id', id);
  if (error) throw error;
}

export async function adminAddDocument(payload: {
  opportunity_type: OpportunityType;
  opportunity_id: string;
  document_name: string;
  description: string | null;
  is_mandatory: boolean;
}) {
  const client = requireSupabase();
  const { error } = await client.from('scheme_documents').insert({
    ...payload,
    scheme_id: payload.opportunity_type === 'scheme' ? payload.opportunity_id : null,
  });
  if (error) throw error;
}

export async function adminAddApplicationLink(payload: {
  opportunity_type: OpportunityType;
  opportunity_id: string;
  label: string;
  link_type: 'official_website' | 'application_portal' | 'download_form' | 'guidelines_pdf';
  url: string;
  storage_path?: string | null;
}) {
  const client = requireSupabase();
  const { error } = await client.from('application_links').insert({
    ...payload,
    scheme_id: payload.opportunity_type === 'scheme' ? payload.opportunity_id : null,
    is_verified: true,
  });
  if (error) throw error;
}

export async function adminAddContact(payload: {
  opportunity_type: OpportunityType;
  opportunity_id: string;
  department_name: string;
  helpline_number: string | null;
  email: string | null;
  office_address: string | null;
  support_portal_url: string | null;
}) {
  const client = requireSupabase();
  const { error } = await client.from('scheme_contacts').insert({
    ...payload,
    scheme_id: payload.opportunity_type === 'scheme' ? payload.opportunity_id : null,
  });
  if (error) throw error;
}

export async function adminAddTutorial(payload: {
  opportunity_type: OpportunityType;
  opportunity_id: string;
  title: string;
  video_url: string;
  language: string;
  source_name: string;
  duration_label: string | null;
}) {
  const client = requireSupabase();
  const { error } = await client.from('tutorials').insert({
    ...payload,
    scheme_id: payload.opportunity_type === 'scheme' ? payload.opportunity_id : null,
  });
  if (error) throw error;
}

export async function adminUpsertEligibilityRule(payload: {
  opportunity_type: OpportunityType;
  opportunity_id: string;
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
  rule_notes: string | null;
}) {
  const client = requireSupabase();
  const { error } = await client.from('eligibility_rules').insert({
    ...payload,
    scheme_id: payload.opportunity_type === 'scheme' ? payload.opportunity_id : null,
  });
  if (error) throw error;
}
