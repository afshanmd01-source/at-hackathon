import { describe, expect, it } from 'vitest';
import { INDIAN_STATES_AND_UTS, ALL_DISTRICTS_SEED } from '../data/indianStates';
import { WELFARE_SCHEMES, SCHOLARSHIPS, SKILL_PROGRAMS } from '../data/seedCatalog';
import {
  calculateAgeFromDob,
  evaluateAllOpportunities,
  evaluateSingleOpportunity,
  getAgeGroupLabel,
} from './eligibilityEngine';
import { SUPPORTED_LANGUAGES, translate } from '../i18n/translations';

describe('India-wide State & UT coverage', () => {
  it('contains exactly 28 States and 8 Union Territories (36 total)', () => {
    const states = INDIAN_STATES_AND_UTS.filter((s) => s.type === 'state');
    const uts = INDIAN_STATES_AND_UTS.filter((s) => s.type === 'union_territory');
    expect(states).toHaveLength(28);
    expect(uts).toHaveLength(8);
    expect(INDIAN_STATES_AND_UTS).toHaveLength(36);
    expect(ALL_DISTRICTS_SEED.length).toBeGreaterThan(100);
  });

  it('supports all 5 interface languages cleanly', () => {
    expect(SUPPORTED_LANGUAGES.map((l) => l.code)).toEqual(['en', 'hi', 'kn', 'te', 'ta']);
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(translate(lang.code, 'heroTitle').length).toBeGreaterThan(10);
      expect(translate(lang.code, 'potentiallyEligible').length).toBeGreaterThan(3);
    }
  });
});

describe('Smart Rule-Based Eligibility Engine', () => {
  it('computes age groups accurately', () => {
    expect(getAgeGroupLabel(15)).toBe('Child & Teenager (Under 18)');
    expect(getAgeGroupLabel(21)).toBe('Young Adult (18–25)');
    expect(getAgeGroupLabel(42)).toBe('Working-Age Adult (26–59)');
    expect(getAgeGroupLabel(67)).toBe('Senior Citizen (60+)');
    expect(calculateAgeFromDob('2000-01-01')).toBeGreaterThanOrEqual(25);
  });

  it('marks senior citizen BPL applicant as potentially eligible for IGNOAPS', () => {
    const ignoaps = WELFARE_SCHEMES.find((s) => s.slug === 'indira-gandhi-national-old-age-pension')!;
    const bihar = INDIAN_STATES_AND_UTS.find((s) => s.code === 'IN-BR')!;

    const result = evaluateSingleOpportunity(
      'scheme',
      ignoaps,
      {
        age: 65,
        annual_family_income: 80000,
        is_bpl_card_holder: true,
      },
      bihar
    );

    expect(result.category).toBe('potentially_eligible');
    expect(result.matchedReasons.length).toBeGreaterThanOrEqual(2);
    expect(result.disclaimer).toContain('does not guarantee');
  });

  it('rejects state-specific scheme when user selects a different state', () => {
    const maharashtraScheme = WELFARE_SCHEMES.find(
      (s) => s.slug === 'maharashtra-majhi-ladki-bahin-yojana'
    )!;
    const tamilNadu = INDIAN_STATES_AND_UTS.find((s) => s.code === 'IN-TN')!;

    const result = evaluateSingleOpportunity(
      'scheme',
      maharashtraScheme,
      {
        age: 30,
        gender: 'female',
        annual_family_income: 120000,
      },
      tamilNadu
    );

    expect(result.category).toBe('does_not_match');
    expect(result.mismatchReasons.some((r) => r.includes('Tamil Nadu'))).toBe(true);
  });

  it('flags additional_info_required when income or gender is missing for a targeted scheme', () => {
    const pragati = SCHOLARSHIPS.find((s) => s.slug === 'aicte-pragati-scholarship-for-girls')!;
    const delhi = INDIAN_STATES_AND_UTS.find((s) => s.code === 'IN-DL')!;

    const result = evaluateSingleOpportunity(
      'scholarship',
      pragati,
      {
        age: 19,
        occupation: 'Student',
        education_level: 'Undergraduate',
      },
      delhi
    );

    expect(result.category).toBe('additional_info_required');
    expect(result.missingInfoReasons.length).toBeGreaterThan(0);
  });

  it('evaluates full catalog across all three modules cleanly', () => {
    const westBengal = INDIAN_STATES_AND_UTS.find((s) => s.code === 'IN-WB')!;
    const allResults = evaluateAllOpportunities(
      {
        age: 20,
        gender: 'female',
        occupation: 'Student',
        education_level: 'Undergraduate',
        annual_family_income: 180000,
        is_rural_resident: false,
      },
      westBengal,
      WELFARE_SCHEMES,
      SCHOLARSHIPS,
      SKILL_PROGRAMS
    );

    expect(allResults.length).toBe(
      WELFARE_SCHEMES.length + SCHOLARSHIPS.length + SKILL_PROGRAMS.length
    );
    expect(allResults.some((r) => r.category === 'potentially_eligible')).toBe(true);
    expect(allResults.some((r) => r.category === 'does_not_match')).toBe(true);
  });
});
