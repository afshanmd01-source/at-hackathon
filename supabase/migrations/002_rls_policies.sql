-- PovertyBridge Row Level Security (RLS) Policies

-- Helper function to check admin membership safely
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles WHERE user_id = uid
  );
$$;

-- Enable RLS on all 16 tables
ALTER TABLE public.states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eligibility_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutorials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Public read access for reference & published opportunity tables
CREATE POLICY "Public read states" ON public.states FOR SELECT USING (true);
CREATE POLICY "Public read districts" ON public.districts FOR SELECT USING (true);
CREATE POLICY "Public read scheme_categories" ON public.scheme_categories FOR SELECT USING (true);

CREATE POLICY "Public read active schemes or admins" ON public.schemes
  FOR SELECT USING (status = 'active' OR public.is_admin(auth.uid()));

CREATE POLICY "Public read active scholarships or admins" ON public.scholarships
  FOR SELECT USING (status = 'active' OR public.is_admin(auth.uid()));

CREATE POLICY "Public read active skill_programs or admins" ON public.skill_programs
  FOR SELECT USING (status = 'active' OR public.is_admin(auth.uid()));

CREATE POLICY "Public read eligibility_rules" ON public.eligibility_rules FOR SELECT USING (true);
CREATE POLICY "Public read scheme_documents" ON public.scheme_documents FOR SELECT USING (true);
CREATE POLICY "Public read scheme_contacts" ON public.scheme_contacts FOR SELECT USING (true);
CREATE POLICY "Public read application_links" ON public.application_links FOR SELECT USING (true);
CREATE POLICY "Public read tutorials" ON public.tutorials FOR SELECT USING (true);

-- Admin write policies for public catalog tables
CREATE POLICY "Admin manage states" ON public.states FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage districts" ON public.districts FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage categories" ON public.scheme_categories FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage schemes" ON public.schemes FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage scholarships" ON public.scholarships FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage skill_programs" ON public.skill_programs FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage eligibility_rules" ON public.eligibility_rules FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage scheme_documents" ON public.scheme_documents FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage scheme_contacts" ON public.scheme_contacts FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage application_links" ON public.application_links FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin manage tutorials" ON public.tutorials FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- Admin roles visibility: users can inspect their own admin role; super_admins manage roles
CREATE POLICY "Users read own admin role" ON public.admin_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Super admins manage admin roles" ON public.admin_roles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid() AND role = 'super_admin')
  );

-- User private data: profiles
CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- User private data: saved_opportunities
CREATE POLICY "Users manage own saved_opportunities" ON public.saved_opportunities
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User private data: applications
CREATE POLICY "Users manage own applications" ON public.applications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User private data: notifications
CREATE POLICY "Users view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users insert own notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own notifications" ON public.notifications
  FOR DELETE USING (auth.uid() = user_id);
