import { supabase, isSupabaseConfigured } from './supabaseClient';
import { INDIAN_STATES_AND_UTS, ALL_DISTRICTS_SEED } from '../data/indianStates';
import {
  SCHEME_CATEGORIES,
  WELFARE_SCHEMES,
  SCHOLARSHIPS,
  SKILL_PROGRAMS,
} from '../data/seedCatalog';
import type {
  AdminRoleRecord,
  AppNotification,
  ApplicationLink,
  ApplicationStatus,
  District,
  EligibilityRule,
  OpportunityType,
  SavedOpportunity,
  SchemeCategory,
  SchemeContact,
  SchemeDocument,
  Scholarship,
  SkillProgram,
  StateUT,
  TutorialResource,
  UserApplication,
  UserProfile,
  WelfareScheme,
} from '../types/database';

function groupByOpportunity<T extends { opportunity_type: OpportunityType; opportunity_id: string }>(
  rows: T[]
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const key = `${row.opportunity_type}:${row.opportunity_id}`;
    const existing = map.get(key) ?? [];
    existing.push(row);
    map.set(key, existing);
  }
  return map;
}

export async function fetchStatesAndDistricts(): Promise<{
  states: StateUT[];
  districts: District[];
  fromDatabase: boolean;
}> {
  if (!supabase) {
    return {
      states: INDIAN_STATES_AND_UTS.map(({ districts: _d, ...s }) => s),
      districts: ALL_DISTRICTS_SEED,
      fromDatabase: false,
    };
  }

  const [{ data: stateRows, error: stateErr }, { data: distRows, error: distErr }] =
    await Promise.all([
      supabase.from('states').select('id, code, name, type, capital, region').order('name'),
      supabase.from('districts').select('id, state_id, name').order('name').range(0, 2500),
    ]);

  if (stateErr || !stateRows || stateRows.length === 0) {
    return {
      states: INDIAN_STATES_AND_UTS.map(({ districts: _d, ...s }) => s),
      districts: ALL_DISTRICTS_SEED,
      fromDatabase: false,
    };
  }

  const dbStates = stateRows as StateUT[];
  const dbDistricts = !distErr && distRows ? (distRows as District[]) : [];

  // Ensure every DB state has its full cities/districts list even if seed.sql has not been re-run
  const stateByCode = new Map(dbStates.map((s) => [s.code, s]));
  const existingKeys = new Set(dbDistricts.map((d) => `${d.state_id}::${d.name.toLowerCase()}`));
  const mergedDistricts: District[] = [...dbDistricts];

  for (const seedState of INDIAN_STATES_AND_UTS) {
    const liveState = stateByCode.get(seedState.code);
    if (!liveState) continue;
    seedState.districts.forEach((cityName, idx) => {
      const key = `${liveState.id}::${cityName.toLowerCase()}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        mergedDistricts.push({
          id: `local-${seedState.code.toLowerCase()}-${idx + 1}`,
          state_id: liveState.id,
          name: cityName,
        });
      }
    });
  }

  mergedDistricts.sort((a, b) => a.name.localeCompare(b.name));

  return {
    states: dbStates,
    districts: mergedDistricts,
    fromDatabase: true,
  };
}

export async function fetchCatalogData(options?: {
  stateCode?: string | null;
  includeDraftsForAdmin?: boolean;
}): Promise<{
  categories: SchemeCategory[];
  schemes: WelfareScheme[];
  scholarships: Scholarship[];
  skillPrograms: SkillProgram[];
  fromDatabase: boolean;
}> {
  const stateCode = options?.stateCode || null;

  if (!supabase) {
    const filterByState = <T extends { is_pan_india: boolean; applicable_state_codes: string[] }>(
      items: T[]
    ) =>
      stateCode
        ? items.filter((item) => item.is_pan_india || item.applicable_state_codes.includes(stateCode))
        : items;

    return {
      categories: SCHEME_CATEGORIES,
      schemes: filterByState(WELFARE_SCHEMES),
      scholarships: filterByState(SCHOLARSHIPS),
      skillPrograms: filterByState(SKILL_PROGRAMS),
      fromDatabase: false,
    };
  }

  // Query PostgreSQL directly with database-level state filtering when stateCode is given
  let schemesQuery = supabase.from('schemes').select('*').order('title');
  let scholarshipsQuery = supabase.from('scholarships').select('*').order('title');
  let skillsQuery = supabase.from('skill_programs').select('*').order('title');

  if (!options?.includeDraftsForAdmin) {
    schemesQuery = schemesQuery.eq('status', 'active');
    scholarshipsQuery = scholarshipsQuery.eq('status', 'active');
    skillsQuery = skillsQuery.eq('status', 'active');
  }

  if (stateCode) {
    const stateFilter = `is_pan_india.eq.true,applicable_state_codes.cs.{${stateCode}}`;
    schemesQuery = schemesQuery.or(stateFilter);
    scholarshipsQuery = scholarshipsQuery.or(stateFilter);
    skillsQuery = skillsQuery.or(stateFilter);
  }

  const [
    catRes,
    schemeRes,
    schRes,
    skillRes,
    rulesRes,
    docsRes,
    contactsRes,
    linksRes,
    tutorialsRes,
  ] = await Promise.all([
    supabase.from('scheme_categories').select('*').order('display_order'),
    schemesQuery,
    scholarshipsQuery,
    skillsQuery,
    supabase.from('eligibility_rules').select('*'),
    supabase.from('scheme_documents').select('*').order('display_order'),
    supabase.from('scheme_contacts').select('*'),
    supabase.from('application_links').select('*'),
    supabase.from('tutorials').select('*'),
  ]);

  if (
    catRes.error ||
    schemeRes.error ||
    schRes.error ||
    skillRes.error ||
    (!schemeRes.data?.length && !schRes.data?.length && !skillRes.data?.length && !options?.includeDraftsForAdmin)
  ) {
    const filterByState = <T extends { is_pan_india: boolean; applicable_state_codes: string[] }>(
      items: T[]
    ) =>
      stateCode
        ? items.filter((item) => item.is_pan_india || item.applicable_state_codes.includes(stateCode))
        : items;

    return {
      categories: SCHEME_CATEGORIES,
      schemes: filterByState(WELFARE_SCHEMES),
      scholarships: filterByState(SCHOLARSHIPS),
      skillPrograms: filterByState(SKILL_PROGRAMS),
      fromDatabase: false,
    };
  }

  const categories = (catRes.data ?? []) as SchemeCategory[];
  const catById = new Map(categories.map((c) => [c.id, c]));

  const rulesMap = groupByOpportunity((rulesRes.data ?? []) as EligibilityRule[]);
  const docsMap = groupByOpportunity((docsRes.data ?? []) as SchemeDocument[]);
  const contactsMap = groupByOpportunity((contactsRes.data ?? []) as SchemeContact[]);
  const linksMap = groupByOpportunity((linksRes.data ?? []) as ApplicationLink[]);
  const tutorialsMap = groupByOpportunity((tutorialsRes.data ?? []) as TutorialResource[]);

  const attachSupport = <T extends { id: string }>(type: OpportunityType, item: T) => {
    const key = `${type}:${item.id}`;
    return {
      ...item,
      eligibility_rules: rulesMap.get(key) ?? [],
      documents: docsMap.get(key) ?? [],
      contacts: contactsMap.get(key) ?? [],
      links: linksMap.get(key) ?? [],
      tutorials: tutorialsMap.get(key) ?? [],
    };
  };

  const schemes = ((schemeRes.data ?? []) as WelfareScheme[]).map((s) => {
    const cat = catById.get(s.category_id);
    return {
      ...attachSupport('scheme', s),
      category_slug: cat?.slug,
      category_name: cat?.name,
    };
  });

  const scholarships = ((schRes.data ?? []) as Scholarship[]).map((sc) =>
    attachSupport('scholarship', sc)
  );
  const skillPrograms = ((skillRes.data ?? []) as SkillProgram[]).map((sk) =>
    attachSupport('skill_program', sk)
  );

  return {
    categories,
    schemes,
    scholarships,
    skillPrograms,
    fromDatabase: true,
  };
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as UserProfile;
}

export async function upsertUserProfile(profile: Partial<UserProfile> & { id: string }) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
  }
  const sanitized = {
    ...profile,
    district_id:
      profile.district_id && profile.district_id.startsWith('local-')
        ? null
        : profile.district_id,
  };
  const { data, error } = await supabase
    .from('profiles')
    .upsert(sanitized, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as UserProfile;
}

export async function fetchSavedOpportunities(userId: string): Promise<SavedOpportunity[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('saved_opportunities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as SavedOpportunity[];
}

export async function toggleSavedOpportunity(
  userId: string,
  opportunityType: OpportunityType,
  opportunityId: string
): Promise<boolean> {
  if (!supabase) {
    throw new Error('Please sign in with a configured Supabase backend to save opportunities.');
  }
  const { data: existing } = await supabase
    .from('saved_opportunities')
    .select('id')
    .eq('user_id', userId)
    .eq('opportunity_type', opportunityType)
    .eq('opportunity_id', opportunityId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from('saved_opportunities').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase.from('saved_opportunities').insert({
    user_id: userId,
    opportunity_type: opportunityType,
    opportunity_id: opportunityId,
  });
  if (error) throw error;
  return true;
}

export async function fetchUserApplications(userId: string): Promise<UserApplication[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error || !data) return [];
  return data as UserApplication[];
}

export async function upsertUserApplication(payload: {
  user_id: string;
  opportunity_type: OpportunityType;
  opportunity_id: string;
  opportunity_title: string;
  status: ApplicationStatus;
  checklist_completed_docs?: string[];
  reference_number?: string | null;
  notes?: string | null;
  deadline_date?: string | null;
}): Promise<UserApplication> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase
    .from('applications')
    .upsert(
      {
        ...payload,
        applied_date: payload.status === 'submitted' ? new Date().toISOString().slice(0, 10) : null,
      },
      { onConflict: 'user_id,opportunity_type,opportunity_id' }
    )
    .select()
    .single();
  if (error) throw error;
  return data as UserApplication;
}

export async function fetchNotifications(userId: string): Promise<AppNotification[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error || !data) return [];
  return data as AppNotification[];
}

export async function createNotification(payload: {
  user_id: string;
  title: string;
  message: string;
  notification_type: 'deadline' | 'recommendation' | 'application_update' | 'system';
  opportunity_type?: OpportunityType | null;
  opportunity_id?: string | null;
}) {
  if (!supabase) return;
  await supabase.from('notifications').insert(payload);
}

export async function markNotificationRead(notificationId: string) {
  if (!supabase) return;
  await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
}

export async function checkAdminRole(userId: string): Promise<AdminRoleRecord | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('admin_roles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as AdminRoleRecord;
}

export async function uploadOfficialFormFile(file: File, slug: string): Promise<{ path: string; publicUrl: string }> {
  if (!supabase) {
    throw new Error('Supabase Storage requires a live Supabase connection.');
  }
  const filePath = `${slug}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const { error } = await supabase.storage.from('official-forms').upload(filePath, file, {
    upsert: true,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('official-forms').getPublicUrl(filePath);
  return { path: filePath, publicUrl: data.publicUrl };
}

export { isSupabaseConfigured };
