import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  checkAdminRole,
  fetchCatalogData,
  fetchNotifications,
  fetchSavedOpportunities,
  fetchStatesAndDistricts,
  fetchUserApplications,
  fetchUserProfile,
  markNotificationRead,
  toggleSavedOpportunity,
  upsertUserApplication,
  upsertUserProfile,
} from '../services/dataService';
import { evaluateAllOpportunities } from '../engine/eligibilityEngine';
import { translate } from '../i18n/translations';
import type {
  AdminRoleRecord,
  AppNotification,
  ApplicationStatus,
  District,
  EligibilityEvaluation,
  LanguageCode,
  OpportunityType,
  SavedOpportunity,
  SchemeCategory,
  Scholarship,
  SkillProgram,
  StateUT,
  UserApplication,
  UserProfile,
  WelfareScheme,
} from '../types/database';

export interface RecentlyViewedItem {
  opportunityType: OpportunityType;
  opportunityId: string;
  title: string;
  viewedAt: string;
}

interface AppContextValue {
  isSupabaseReady: boolean;
  isLoading: boolean;
  isCatalogFromDb: boolean;
  user: User | null;
  profile: UserProfile | null;
  adminRole: AdminRoleRecord | null;
  states: StateUT[];
  districts: District[];
  stateCities: District[];
  selectedStateCode: string | null;
  selectedState: StateUT | null;
  setSelectedStateCode: (code: string | null) => void;
  selectedCityName: string | null;
  setSelectedCityName: (city: string | null) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
  categories: SchemeCategory[];
  schemes: WelfareScheme[];
  scholarships: Scholarship[];
  skillPrograms: SkillProgram[];
  savedOpportunities: SavedOpportunity[];
  applications: UserApplication[];
  notifications: AppNotification[];
  recentlyViewed: RecentlyViewedItem[];
  evaluations: EligibilityEvaluation[];
  refreshCatalog: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  saveProfile: (partial: Partial<UserProfile>) => Promise<UserProfile>;
  toggleSave: (type: OpportunityType, id: string) => Promise<boolean>;
  isSaved: (type: OpportunityType, id: string) => boolean;
  updateApplicationProgress: (payload: {
    opportunityType: OpportunityType;
    opportunityId: string;
    opportunityTitle: string;
    status: ApplicationStatus;
    checklistCompletedDocs?: string[];
    referenceNumber?: string | null;
    notes?: string | null;
    deadlineDate?: string | null;
  }) => Promise<void>;
  markRead: (notificationId: string) => Promise<void>;
  recordViewed: (type: OpportunityType, id: string, title: string) => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_STATE_KEY = 'pb_selected_state_code';
const STORAGE_CITY_KEY = 'pb_selected_city_name';
const STORAGE_LANG_KEY = 'pb_language';
const STORAGE_RECENT_KEY = 'pb_recently_viewed';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isCatalogFromDb, setIsCatalogFromDb] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRoleRecord | null>(null);

  const [states, setStates] = useState<StateUT[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);

  const [selectedStateCode, setSelectedStateCodeState] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_STATE_KEY) || null;
  });

  const [selectedCityName, setSelectedCityNameState] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_CITY_KEY) || null;
  });

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY) as LanguageCode | null;
    return saved && ['en', 'hi', 'kn', 'te', 'ta'].includes(saved) ? saved : 'en';
  });

  const [categories, setCategories] = useState<SchemeCategory[]>([]);
  const [schemes, setSchemes] = useState<WelfareScheme[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [skillPrograms, setSkillPrograms] = useState<SkillProgram[]>([]);

  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>([]);
  const [applications, setApplications] = useState<UserApplication[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RECENT_KEY);
      return raw ? (JSON.parse(raw) as RecentlyViewedItem[]) : [];
    } catch {
      return [];
    }
  });

  const setSelectedCityName = useCallback((city: string | null) => {
    setSelectedCityNameState(city);
    if (city) {
      localStorage.setItem(STORAGE_CITY_KEY, city);
    } else {
      localStorage.removeItem(STORAGE_CITY_KEY);
    }
  }, []);

  const setSelectedStateCode = useCallback(
    (code: string | null) => {
      setSelectedStateCodeState(code);
      if (code) {
        localStorage.setItem(STORAGE_STATE_KEY, code);
      } else {
        localStorage.removeItem(STORAGE_STATE_KEY);
      }
      setSelectedCityName(null);
    },
    [setSelectedCityName]
  );

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, []);

  const t = useCallback((key: string) => translate(language, key), [language]);

  const selectedState = useMemo(
    () => states.find((s) => s.code === selectedStateCode) ?? null,
    [states, selectedStateCode]
  );

  const stateCities = useMemo(() => {
    if (!selectedState) return [];
    return districts
      .filter((d) => d.state_id === selectedState.id)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [districts, selectedState]);

  const refreshCatalog = useCallback(async () => {
    const res = await fetchCatalogData({ stateCode: selectedStateCode });
    setCategories(res.categories);
    setSchemes(res.schemes);
    setScholarships(res.scholarships);
    setSkillPrograms(res.skillPrograms);
    setIsCatalogFromDb(res.fromDatabase);
  }, [selectedStateCode]);

  const refreshUserData = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setAdminRole(null);
      setSavedOpportunities([]);
      setApplications([]);
      setNotifications([]);
      return;
    }

    const [prof, role, saved, apps, notifs] = await Promise.all([
      fetchUserProfile(user.id),
      checkAdminRole(user.id),
      fetchSavedOpportunities(user.id),
      fetchUserApplications(user.id),
      fetchNotifications(user.id),
    ]);

    setProfile(prof);
    setAdminRole(role);
    setSavedOpportunities(saved);
    setApplications(apps);
    setNotifications(notifs);

    if (prof?.preferred_language) {
      setLanguage(prof.preferred_language);
    }
    if (prof?.state_id && states.length > 0) {
      const matched = states.find((s) => s.id === prof.state_id);
      if (matched && !localStorage.getItem(STORAGE_STATE_KEY)) {
        setSelectedStateCode(matched.code);
      }
    }
  }, [user, states, setLanguage, setSelectedStateCode]);

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      const geo = await fetchStatesAndDistricts();
      if (!active) return;
      setStates(geo.states);
      setDistricts(geo.districts);

      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (active) setUser(data.session?.user ?? null);
      }
      setIsLoading(false);
    })();

    if (!supabase) return () => { active = false; };

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  // Realtime notifications listener
  useEffect(() => {
    if (!supabase || !user) return;
    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchNotifications(user.id).then(setNotifications);
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [user]);

  const saveProfile = useCallback(
    async (partial: Partial<UserProfile>) => {
      if (!user) throw new Error('You must be signed in to update your profile.');
      const updated = await upsertUserProfile({
        ...profile,
        ...partial,
        id: user.id,
        email: user.email ?? profile?.email ?? null,
      });
      setProfile(updated);
      if (updated.state_id) {
        const matched = states.find((s) => s.id === updated.state_id);
        if (matched) setSelectedStateCode(matched.code);
      }
      if (updated.preferred_language) {
        setLanguage(updated.preferred_language);
      }
      return updated;
    },
    [user, profile, states, setSelectedStateCode, setLanguage]
  );

  const toggleSave = useCallback(
    async (type: OpportunityType, id: string) => {
      if (!user) {
        throw new Error('Sign in to save opportunities to your personal dashboard.');
      }
      const nowSaved = await toggleSavedOpportunity(user.id, type, id);
      const updated = await fetchSavedOpportunities(user.id);
      setSavedOpportunities(updated);
      return nowSaved;
    },
    [user]
  );

  const isSaved = useCallback(
    (type: OpportunityType, id: string) =>
      savedOpportunities.some((s) => s.opportunity_type === type && s.opportunity_id === id),
    [savedOpportunities]
  );

  const updateApplicationProgress = useCallback(
    async (payload: {
      opportunityType: OpportunityType;
      opportunityId: string;
      opportunityTitle: string;
      status: ApplicationStatus;
      checklistCompletedDocs?: string[];
      referenceNumber?: string | null;
      notes?: string | null;
      deadlineDate?: string | null;
    }) => {
      if (!user) {
        throw new Error('Sign in to track your application progress.');
      }
      await upsertUserApplication({
        user_id: user.id,
        opportunity_type: payload.opportunityType,
        opportunity_id: payload.opportunityId,
        opportunity_title: payload.opportunityTitle,
        status: payload.status,
        checklist_completed_docs: payload.checklistCompletedDocs,
        reference_number: payload.referenceNumber,
        notes: payload.notes,
        deadline_date: payload.deadlineDate,
      });
      const updated = await fetchUserApplications(user.id);
      setApplications(updated);
    },
    [user]
  );

  const markRead = useCallback(
    async (notificationId: string) => {
      await markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
      );
    },
    []
  );

  const recordViewed = useCallback((type: OpportunityType, id: string, title: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter(
        (item) => !(item.opportunityType === type && item.opportunityId === id)
      );
      const next: RecentlyViewedItem[] = [
        { opportunityType: type, opportunityId: id, title, viewedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, 8);
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setAdminRole(null);
  }, []);

  const selectedDistrictName = useMemo(() => {
    if (selectedCityName) return selectedCityName;
    if (!profile?.district_id) return null;
    return districts.find((d) => d.id === profile.district_id)?.name ?? null;
  }, [selectedCityName, profile, districts]);

  const evaluations = useMemo(() => {
    const effectiveProfile: Partial<UserProfile> = profile ?? {};
    return evaluateAllOpportunities(
      effectiveProfile,
      selectedState,
      schemes,
      scholarships,
      skillPrograms,
      selectedDistrictName
    );
  }, [profile, selectedState, schemes, scholarships, skillPrograms, selectedDistrictName]);

  const value: AppContextValue = {
    isSupabaseReady: isSupabaseConfigured,
    isLoading,
    isCatalogFromDb,
    user,
    profile,
    adminRole,
    states,
    districts,
    stateCities,
    selectedStateCode,
    selectedState,
    setSelectedStateCode,
    selectedCityName,
    setSelectedCityName,
    language,
    setLanguage,
    t,
    categories,
    schemes,
    scholarships,
    skillPrograms,
    savedOpportunities,
    applications,
    notifications,
    recentlyViewed,
    evaluations,
    refreshCatalog,
    refreshUserData,
    saveProfile,
    toggleSave,
    isSaved,
    updateApplicationProgress,
    markRead,
    recordViewed,
    signOut,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
