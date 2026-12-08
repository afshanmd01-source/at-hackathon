import type { Scholarship, SkillProgram, WelfareScheme } from '../types/database';
import { CENTRAL_SCHEMES_PART_1 } from './schemesCentralPart1';
import { CENTRAL_SCHEMES_PART_2 } from './schemesCentralPart2';
import { STATE_SCHEMES_DATA } from './schemesStateData';
import { SCHOLARSHIPS_PART_1 } from './scholarshipsPart1';
import { SCHOLARSHIPS_PART_2 } from './scholarshipsPart2';
import { SKILLS_PART_1 } from './skillsPart1';
import { SKILLS_PART_2 } from './skillsPart2';

export {
  SCHEME_CATEGORIES,
  SKILL_CATEGORIES,
  EDUCATION_LEVEL_OPTIONS,
  OCCUPATION_OPTIONS,
} from './categoriesAndOptions';

export const WELFARE_SCHEMES: WelfareScheme[] = [
  ...CENTRAL_SCHEMES_PART_1,
  ...CENTRAL_SCHEMES_PART_2,
  ...STATE_SCHEMES_DATA,
];

export const SCHOLARSHIPS: Scholarship[] = [
  ...SCHOLARSHIPS_PART_1,
  ...SCHOLARSHIPS_PART_2,
];

export const SKILL_PROGRAMS: SkillProgram[] = [
  ...SKILLS_PART_1,
  ...SKILLS_PART_2,
];
