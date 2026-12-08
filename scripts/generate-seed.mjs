import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function uuidFromKey(key) {
  const hex = crypto.createHash('md5').update(`povertybridge:${key}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlArr(arr) {
  if (!arr || arr.length === 0) return "'{}'::text[]";
  const items = arr.map((x) => sqlStr(x)).join(', ');
  return `ARRAY[${items}]::text[]`;
}

function sqlNum(val) {
  if (val === null || val === undefined) return 'NULL';
  return String(val);
}

function sqlBool(val) {
  if (val === null || val === undefined) return 'NULL';
  return val ? 'true' : 'false';
}

// Import TS modules directly using Node 26 native TypeScript support
const statesMod = await import('../src/data/indianStates.ts');
const catalogMod = await import('../src/data/seedCatalog.ts');

const lines = [];
lines.push('-- PovertyBridge Verified Seed Data');
lines.push('-- Generated from verified official Indian government sources.');
lines.push('-- Safe to run multiple times (uses ON CONFLICT DO NOTHING / DO UPDATE).');
lines.push('');

// 1. States & UTs
lines.push('-- 1. All 28 States and 8 Union Territories of India');
for (const st of statesMod.INDIAN_STATES_AND_UTS) {
  const stUuid = uuidFromKey(st.id);
  lines.push(
    `INSERT INTO public.states (id, code, name, type, capital, region) VALUES (${sqlStr(stUuid)}, ${sqlStr(st.code)}, ${sqlStr(st.name)}, ${sqlStr(st.type)}, ${sqlStr(st.capital)}, ${sqlStr(st.region)}) ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, capital = EXCLUDED.capital, region = EXCLUDED.region;`
  );
}
lines.push('');

// 2. Districts
lines.push('-- 2. Districts');
for (const st of statesMod.INDIAN_STATES_AND_UTS) {
  const stUuid = uuidFromKey(st.id);
  for (const distName of st.districts) {
    const dUuid = uuidFromKey(`dist:${st.code}:${distName}`);
    lines.push(
      `INSERT INTO public.districts (id, state_id, name) VALUES (${sqlStr(dUuid)}, ${sqlStr(stUuid)}, ${sqlStr(distName)}) ON CONFLICT (state_id, name) DO NOTHING;`
    );
  }
}
lines.push('');

// 3. Scheme Categories
lines.push('-- 3. Scheme Categories');
for (const cat of catalogMod.SCHEME_CATEGORIES) {
  const catUuid = uuidFromKey(cat.id);
  lines.push(
    `INSERT INTO public.scheme_categories (id, slug, name, description, icon_name, display_order) VALUES (${sqlStr(catUuid)}, ${sqlStr(cat.slug)}, ${sqlStr(cat.name)}, ${sqlStr(cat.description)}, ${sqlStr(cat.icon_name)}, ${cat.display_order}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;`
  );
}
lines.push('');

function emitSupportRows(oppType, item, schemeUuid = null) {
  const oppUuid = uuidFromKey(item.id);
  const sUuidSql = schemeUuid ? sqlStr(schemeUuid) : 'NULL';

  for (const r of item.eligibility_rules || []) {
    const rUuid = uuidFromKey(r.id);
    lines.push(
      `INSERT INTO public.eligibility_rules (id, opportunity_type, opportunity_id, scheme_id, min_age, max_age, max_annual_income, required_gender, allowed_occupations, allowed_education_levels, requires_bpl, requires_disability, requires_rural, applicable_state_codes, applicable_districts, rule_notes) VALUES (${sqlStr(rUuid)}, ${sqlStr(oppType)}, ${sqlStr(oppUuid)}, ${sUuidSql}, ${sqlNum(r.min_age)}, ${sqlNum(r.max_age)}, ${sqlNum(r.max_annual_income)}, ${sqlStr(r.required_gender)}, ${sqlArr(r.allowed_occupations)}, ${sqlArr(r.allowed_education_levels)}, ${sqlBool(r.requires_bpl)}, ${sqlBool(r.requires_disability)}, ${sqlBool(r.requires_rural)}, ${sqlArr(r.applicable_state_codes)}, ${sqlArr(r.applicable_districts)}, ${sqlStr(r.rule_notes)}) ON CONFLICT (id) DO NOTHING;`
    );
  }

  for (const d of item.documents || []) {
    const dUuid = uuidFromKey(d.id);
    lines.push(
      `INSERT INTO public.scheme_documents (id, opportunity_type, opportunity_id, scheme_id, document_name, description, is_mandatory, display_order) VALUES (${sqlStr(dUuid)}, ${sqlStr(oppType)}, ${sqlStr(oppUuid)}, ${sUuidSql}, ${sqlStr(d.document_name)}, ${sqlStr(d.description)}, ${sqlBool(d.is_mandatory)}, ${d.display_order}) ON CONFLICT (id) DO NOTHING;`
    );
  }

  for (const c of item.contacts || []) {
    const cUuid = uuidFromKey(c.id);
    lines.push(
      `INSERT INTO public.scheme_contacts (id, opportunity_type, opportunity_id, scheme_id, department_name, helpline_number, email, office_address, support_portal_url) VALUES (${sqlStr(cUuid)}, ${sqlStr(oppType)}, ${sqlStr(oppUuid)}, ${sUuidSql}, ${sqlStr(c.department_name)}, ${sqlStr(c.helpline_number)}, ${sqlStr(c.email)}, ${sqlStr(c.office_address)}, ${sqlStr(c.support_portal_url)}) ON CONFLICT (id) DO NOTHING;`
    );
  }

  for (const l of item.links || []) {
    const lUuid = uuidFromKey(l.id);
    lines.push(
      `INSERT INTO public.application_links (id, opportunity_type, opportunity_id, scheme_id, label, link_type, url, is_verified) VALUES (${sqlStr(lUuid)}, ${sqlStr(oppType)}, ${sqlStr(oppUuid)}, ${sUuidSql}, ${sqlStr(l.label)}, ${sqlStr(l.link_type)}, ${sqlStr(l.url)}, ${sqlBool(l.is_verified)}) ON CONFLICT (id) DO NOTHING;`
    );
  }

  for (const t of item.tutorials || []) {
    const tUuid = uuidFromKey(t.id);
    lines.push(
      `INSERT INTO public.tutorials (id, opportunity_type, opportunity_id, scheme_id, title, video_url, language, source_name, duration_label) VALUES (${sqlStr(tUuid)}, ${sqlStr(oppType)}, ${sqlStr(oppUuid)}, ${sUuidSql}, ${sqlStr(t.title)}, ${sqlStr(t.video_url)}, ${sqlStr(t.language)}, ${sqlStr(t.source_name)}, ${sqlStr(t.duration_label)}) ON CONFLICT (id) DO NOTHING;`
    );
  }
}

// 4. Schemes
lines.push('-- 4. Government Welfare Schemes');
for (const s of catalogMod.WELFARE_SCHEMES) {
  const sUuid = uuidFromKey(s.id);
  const catUuid = uuidFromKey(s.category_id);
  const stUuid = s.state_id ? uuidFromKey(s.state_id) : null;
  lines.push(
    `INSERT INTO public.schemes (id, slug, title, short_summary, description, benefits, category_id, government_level, is_pan_india, state_id, applicable_state_codes, min_age, max_age, max_annual_income, eligibility_summary, application_procedure, source_url, last_verified_date, verification_status, status, application_deadline) VALUES (${sqlStr(sUuid)}, ${sqlStr(s.slug)}, ${sqlStr(s.title)}, ${sqlStr(s.short_summary)}, ${sqlStr(s.description)}, ${sqlStr(s.benefits)}, ${sqlStr(catUuid)}, ${sqlStr(s.government_level)}, ${sqlBool(s.is_pan_india)}, ${sqlStr(stUuid)}, ${sqlArr(s.applicable_state_codes)}, ${sqlNum(s.min_age)}, ${sqlNum(s.max_age)}, ${sqlNum(s.max_annual_income)}, ${sqlStr(s.eligibility_summary)}, ${sqlArr(s.application_procedure)}, ${sqlStr(s.source_url)}, ${sqlStr(s.last_verified_date)}, ${sqlStr(s.verification_status)}, ${sqlStr(s.status)}, ${sqlStr(s.application_deadline)}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, benefits = EXCLUDED.benefits, last_verified_date = EXCLUDED.last_verified_date;`
  );
  emitSupportRows('scheme', s, sUuid);
}
lines.push('');

// 5. Scholarships
lines.push('-- 5. Educational Scholarships');
for (const sc of catalogMod.SCHOLARSHIPS) {
  const scUuid = uuidFromKey(sc.id);
  const stUuid = sc.state_id ? uuidFromKey(sc.state_id) : null;
  lines.push(
    `INSERT INTO public.scholarships (id, slug, title, provider, short_summary, description, financial_benefits, education_levels, eligible_courses, academic_requirements, eligibility_summary, government_level, is_pan_india, state_id, applicable_state_codes, min_age, max_age, max_annual_income, application_deadline, application_procedure, source_url, last_verified_date, verification_status, status) VALUES (${sqlStr(scUuid)}, ${sqlStr(sc.slug)}, ${sqlStr(sc.title)}, ${sqlStr(sc.provider)}, ${sqlStr(sc.short_summary)}, ${sqlStr(sc.description)}, ${sqlStr(sc.financial_benefits)}, ${sqlArr(sc.education_levels)}, ${sqlArr(sc.eligible_courses)}, ${sqlStr(sc.academic_requirements)}, ${sqlStr(sc.eligibility_summary)}, ${sqlStr(sc.government_level)}, ${sqlBool(sc.is_pan_india)}, ${sqlStr(stUuid)}, ${sqlArr(sc.applicable_state_codes)}, ${sqlNum(sc.min_age)}, ${sqlNum(sc.max_age)}, ${sqlNum(sc.max_annual_income)}, ${sqlStr(sc.application_deadline)}, ${sqlArr(sc.application_procedure)}, ${sqlStr(sc.source_url)}, ${sqlStr(sc.last_verified_date)}, ${sqlStr(sc.verification_status)}, ${sqlStr(sc.status)}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, financial_benefits = EXCLUDED.financial_benefits, last_verified_date = EXCLUDED.last_verified_date;`
  );
  emitSupportRows('scholarship', sc, null);
}
lines.push('');

// 6. Skill Programs
lines.push('-- 6. Skill Development Programs');
for (const sk of catalogMod.SKILL_PROGRAMS) {
  const skUuid = uuidFromKey(sk.id);
  const stUuid = sk.state_id ? uuidFromKey(sk.state_id) : null;
  lines.push(
    `INSERT INTO public.skill_programs (id, slug, title, category, short_summary, description, skills_taught, training_provider, training_duration, fee_details, is_free, eligibility_summary, min_age, max_age, min_education, government_level, is_pan_india, state_id, applicable_state_codes, available_districts, available_locations, registration_details, application_procedure, source_url, last_verified_date, verification_status, status) VALUES (${sqlStr(skUuid)}, ${sqlStr(sk.slug)}, ${sqlStr(sk.title)}, ${sqlStr(sk.category)}, ${sqlStr(sk.short_summary)}, ${sqlStr(sk.description)}, ${sqlArr(sk.skills_taught)}, ${sqlStr(sk.training_provider)}, ${sqlStr(sk.training_duration)}, ${sqlStr(sk.fee_details)}, ${sqlBool(sk.is_free)}, ${sqlStr(sk.eligibility_summary)}, ${sqlNum(sk.min_age)}, ${sqlNum(sk.max_age)}, ${sqlStr(sk.min_education)}, ${sqlStr(sk.government_level)}, ${sqlBool(sk.is_pan_india)}, ${sqlStr(stUuid)}, ${sqlArr(sk.applicable_state_codes)}, ${sqlArr(sk.available_districts)}, ${sqlArr(sk.available_locations)}, ${sqlStr(sk.registration_details)}, ${sqlArr(sk.application_procedure)}, ${sqlStr(sk.source_url)}, ${sqlStr(sk.last_verified_date)}, ${sqlStr(sk.verification_status)}, ${sqlStr(sk.status)}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, last_verified_date = EXCLUDED.last_verified_date;`
  );
  emitSupportRows('skill_program', sk, null);
}

const outPath = path.join(rootDir, 'supabase', 'seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} (${lines.length} lines)`);
