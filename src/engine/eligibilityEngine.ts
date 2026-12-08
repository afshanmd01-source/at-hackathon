import type {
  EligibilityEvaluation,
  EligibilityMatchCategory,
  EligibilityRule,
  GovernmentLevel,
  OpportunityType,
  Scholarship,
  SkillProgram,
  StateUT,
  UserProfile,
  WelfareScheme,
} from '../types/database';

export const ELIGIBILITY_DISCLAIMER =
  'Informational match only based on your profile details. PovertyBridge does not guarantee eligibility or approval; final verification rests with the concerned government department or provider.';

export function calculateAgeFromDob(dob: string | null | undefined): number | null {
  if (!dob) return null;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const m = today.getMonth() - parsed.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

export function getAgeGroupLabel(age: number | null): string {
  if (age === null) return 'All Ages';
  if (age < 18) return 'Child & Teenager (Under 18)';
  if (age <= 25) return 'Young Adult (18–25)';
  if (age < 60) return 'Working-Age Adult (26–59)';
  return 'Senior Citizen (60+)';
}

interface EvaluableItem {
  id: string;
  title: string;
  short_summary: string;
  government_level: GovernmentLevel;
  is_pan_india: boolean;
  applicable_state_codes: string[];
  min_age: number | null;
  max_age: number | null;
  max_annual_income?: number | null;
  eligibility_rules?: EligibilityRule[];
  education_levels?: string[];
  category?: string;
  category_name?: string;
  available_districts?: string[];
}

function evaluateCoreRules(
  opportunityType: OpportunityType,
  item: EvaluableItem,
  profile: Partial<UserProfile>,
  selectedState: StateUT | null,
  selectedDistrictName?: string | null
): EligibilityEvaluation {
  const matchedReasons: string[] = [];
  const missingInfoReasons: string[] = [];
  const mismatchReasons: string[] = [];
  let score = 50;

  const primaryRule: Partial<EligibilityRule> = item.eligibility_rules?.[0] ?? {};
  const minAge = primaryRule.min_age ?? item.min_age ?? null;
  const maxAge = primaryRule.max_age ?? item.max_age ?? null;
  const maxIncome = primaryRule.max_annual_income ?? item.max_annual_income ?? null;
  const requiredGender = primaryRule.required_gender ?? 'any';
  const allowedOccupations = primaryRule.allowed_occupations ?? [];
  const allowedEducation =
    primaryRule.allowed_education_levels?.length
      ? primaryRule.allowed_education_levels
      : item.education_levels ?? [];
  const requiresBpl = primaryRule.requires_bpl ?? false;
  const requiresDisability = primaryRule.requires_disability ?? false;
  const requiresRural = primaryRule.requires_rural ?? null;
  const ruleStates =
    primaryRule.applicable_state_codes?.length
      ? primaryRule.applicable_state_codes
      : item.applicable_state_codes ?? [];

  // 1. State / UT geographical check
  if (item.is_pan_india || ruleStates.length === 0) {
    matchedReasons.push('Available across all 28 States & 8 Union Territories of India');
    score += 10;
  } else if (!selectedState) {
    missingInfoReasons.push(
      `Select your State/UT to confirm regional eligibility (${ruleStates.join(', ')})`
    );
  } else if (ruleStates.includes(selectedState.code)) {
    matchedReasons.push(`Applicable in your selected state/UT (${selectedState.name})`);
    score += 18;
  } else {
    mismatchReasons.push(
      `Restricted to ${ruleStates.join(', ')}; your selected state is ${selectedState.name}`
    );
  }

  // Optional district check for skill programs with district lists
  if (
    opportunityType === 'skill_program' &&
    item.available_districts &&
    item.available_districts.length > 0 &&
    selectedDistrictName
  ) {
    if (item.available_districts.includes(selectedDistrictName)) {
      matchedReasons.push(`Training centres available in ${selectedDistrictName} district`);
      score += 8;
    }
  }

  // 2. Age check (supporting DOB or direct age)
  const effectiveAge = profile.age ?? calculateAgeFromDob(profile.date_of_birth);
  if (minAge !== null || maxAge !== null) {
    if (effectiveAge === null || effectiveAge === undefined) {
      missingInfoReasons.push(
        `Add your age or date of birth (criterion: ${minAge ?? 0}–${maxAge ?? 'any'} years)`
      );
    } else {
      const tooYoung = minAge !== null && effectiveAge < minAge;
      const tooOld = maxAge !== null && effectiveAge > maxAge;
      if (tooYoung) {
        mismatchReasons.push(`Minimum age required is ${minAge} years (your age: ${effectiveAge})`);
      } else if (tooOld) {
        mismatchReasons.push(`Maximum age limit is ${maxAge} years (your age: ${effectiveAge})`);
      } else {
        matchedReasons.push(`Matches age requirement (${effectiveAge} years)`);
        score += 15;
      }
    }
  } else if (effectiveAge !== null) {
    matchedReasons.push(`Open to your age group (${getAgeGroupLabel(effectiveAge)})`);
  }

  // 3. Annual family income check
  if (maxIncome !== null) {
    if (profile.annual_family_income === null || profile.annual_family_income === undefined) {
      missingInfoReasons.push(
        `Provide annual family income (ceiling: ₹${maxIncome.toLocaleString('en-IN')}/year)`
      );
    } else if (profile.annual_family_income <= maxIncome) {
      matchedReasons.push(
        `Annual family income (₹${profile.annual_family_income.toLocaleString('en-IN')}) is within ₹${maxIncome.toLocaleString('en-IN')} limit`
      );
      score += 15;
    } else {
      mismatchReasons.push(
        `Annual family income exceeds the ₹${maxIncome.toLocaleString('en-IN')} ceiling`
      );
    }
  }

  // 4. Gender check (only when scheme explicitly restricts and user voluntarily provides)
  if (requiredGender && requiredGender !== 'any') {
    if (!profile.gender || profile.gender === 'prefer_not_to_say') {
      missingInfoReasons.push(`Program specifically targets ${requiredGender} applicants`);
    } else if (profile.gender === requiredGender) {
      matchedReasons.push(`Matches target beneficiary group (${requiredGender})`);
      score += 10;
    } else {
      mismatchReasons.push(`Specifically designed for ${requiredGender} applicants`);
    }
  }

  // 5. Occupation check
  if (allowedOccupations.length > 0) {
    if (!profile.occupation) {
      missingInfoReasons.push(
        `Specify occupation (intended for: ${allowedOccupations.slice(0, 3).join(', ')})`
      );
    } else if (allowedOccupations.includes(profile.occupation)) {
      matchedReasons.push(`Matches your occupation (${profile.occupation})`);
      score += 15;
    } else {
      mismatchReasons.push(
        `Targeted at ${allowedOccupations.join(', ')}; your profile lists ${profile.occupation}`
      );
    }
  }

  // 6. Education level check
  if (allowedEducation.length > 0) {
    if (!profile.education_level) {
      missingInfoReasons.push(
        `Add education level (covers: ${allowedEducation.slice(0, 3).join(', ')})`
      );
    } else if (allowedEducation.includes(profile.education_level)) {
      matchedReasons.push(`Aligned with your education level (${profile.education_level})`);
      score += 15;
    } else {
      mismatchReasons.push(
        `Meant for ${allowedEducation.join(', ')}; your profile lists ${profile.education_level}`
      );
    }
  }

  // 7. Disability check
  if (requiresDisability) {
    if (profile.has_disability) {
      matchedReasons.push('Matches disability support criteria');
      score += 15;
    } else {
      mismatchReasons.push('Requires certified disability (Persons with Disabilities)');
    }
  }

  // 8. BPL check
  if (requiresBpl) {
    if (profile.is_bpl_card_holder) {
      matchedReasons.push('Matches BPL household requirement');
      score += 10;
    } else {
      missingInfoReasons.push('Confirm whether your household holds a valid BPL Ration Card');
    }
  }

  // 9. Rural / Urban residence check
  if (requiresRural === true) {
    if (profile.is_rural_resident === null || profile.is_rural_resident === undefined) {
      missingInfoReasons.push('Confirm whether you reside in a rural/Gram Panchayat area');
    } else if (profile.is_rural_resident) {
      matchedReasons.push('Available for rural household residents');
      score += 10;
    } else {
      mismatchReasons.push('Restricted to rural (Gram Panchayat) households');
    }
  }

  // 10. Interest boost
  if (profile.interests && profile.interests.length > 0) {
    const labelToMatch = (item.category_name || item.category || opportunityType).toLowerCase();
    const interestMatch = profile.interests.some((int) =>
      labelToMatch.includes(int.toLowerCase()) || int.toLowerCase().includes(labelToMatch)
    );
    if (interestMatch) {
      matchedReasons.push('Matches your selected areas of interest');
      score += 8;
    }
  }

  // Determine final bucket
  let category: EligibilityMatchCategory;
  if (mismatchReasons.length > 0) {
    category = 'does_not_match';
    score = Math.max(5, score - mismatchReasons.length * 30);
  } else if (missingInfoReasons.length > 0) {
    category = 'additional_info_required';
    score = Math.min(84, score);
  } else {
    category = 'potentially_eligible';
    score = Math.min(100, Math.max(70, score));
  }

  return {
    opportunityType,
    opportunityId: item.id,
    title: item.title,
    shortSummary: item.short_summary,
    governmentLevel: item.government_level,
    category,
    score,
    matchedReasons,
    missingInfoReasons,
    mismatchReasons,
    disclaimer: ELIGIBILITY_DISCLAIMER,
  };
}

export function evaluateAllOpportunities(
  profile: Partial<UserProfile>,
  selectedState: StateUT | null,
  schemes: WelfareScheme[],
  scholarships: Scholarship[],
  skillPrograms: SkillProgram[],
  selectedDistrictName?: string | null
): EligibilityEvaluation[] {
  const results: EligibilityEvaluation[] = [
    ...schemes.map((s) =>
      evaluateCoreRules('scheme', s, profile, selectedState, selectedDistrictName)
    ),
    ...scholarships.map((sc) =>
      evaluateCoreRules('scholarship', sc, profile, selectedState, selectedDistrictName)
    ),
    ...skillPrograms.map((sk) =>
      evaluateCoreRules('skill_program', sk, profile, selectedState, selectedDistrictName)
    ),
  ];

  const rank: Record<EligibilityMatchCategory, number> = {
    potentially_eligible: 0,
    additional_info_required: 1,
    does_not_match: 2,
  };

  return results.sort((a, b) => {
    if (rank[a.category] !== rank[b.category]) {
      return rank[a.category] - rank[b.category];
    }
    return b.score - a.score;
  });
}

export function evaluateSingleOpportunity(
  opportunityType: OpportunityType,
  item: WelfareScheme | Scholarship | SkillProgram,
  profile: Partial<UserProfile>,
  selectedState: StateUT | null,
  selectedDistrictName?: string | null
): EligibilityEvaluation {
  return evaluateCoreRules(opportunityType, item, profile, selectedState, selectedDistrictName);
}
