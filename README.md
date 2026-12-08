# PovertyBridge – Connecting People to Opportunities

**Tagline:** *PovertyBridge – Discover Support. Access Opportunities. Build a Better Future.*

PovertyBridge is a full-stack React + TypeScript + Tailwind CSS + Supabase web application aligned with **UN Sustainable Development Goal 1 (No Poverty)**. It helps citizens across **all 28 States and 8 Union Territories of India** (with comprehensive city/district selection) discover Central and State Government welfare schemes, educational scholarships, and skill development programs.

## Key Modules & Features

1. **India-Wide State, UT & City/District Filtering (Database-Backed)**
   - Supports all 28 States and 8 Union Territories with 600+ cities and districts.
   - Filters PostgreSQL queries for Pan-India Central Government opportunities plus State/UT-specific programs.
2. **Module 1 – Government Welfare Schemes**
   - Covers 10 categories: Agriculture & Farmers, Women Empowerment, Senior Citizen Welfare, Healthcare, Housing, Financial Assistance, Social Security, Disability Support, Rural Development, and Food & Basic Needs.
3. **Module 2 – Educational Scholarship Finder**
   - Covers School, Pre-University, Diploma, Undergraduate, Postgraduate, and Professional course scholarships with income, academic, and deadline tracking.
4. **Module 3 – Skill Development Programs**
   - Covers Digital Literacy, Electrical, Electronics & Mobile Repair, Tailoring, Agriculture, Welding, Entrepreneurship, Communication, Vocational, and Government Skill India programs.
5. **Smart Rule-Based Eligibility & Recommendation Engine**
   - Evaluates age/DOB, state, city/district, income, education, occupation, gender (voluntary), BPL, rural residency, and disability status.
   - Categorizes results into **Potentially Eligible**, **Additional Information Required**, and **Does Not Match Current Criteria** with clear explanations and a non-guarantee disclaimer.
6. **Multilingual & Voice-Accessible Interface**
   - Supports English, Hindi, Kannada, Telugu, and Tamil UI translations plus Web Speech API text-to-speech (`Listen Aloud`).
7. **Application Assistance, User Dashboard & Secure Admin Dashboard**
   - Step-by-step instructions, interactive document checklists, official portal links, Supabase Storage PDF form uploads, real-time notifications, and `admin_roles`-protected CRUD & verification workflows.

## Supabase Setup

1. Create a free project on [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_and_triggers.sql`
   - `supabase/seed.sql` (populates all 28 States, 8 Union Territories, 600+ cities/districts, categories, and verified opportunities)
3. Copy `.env.example` to `.env` and add your project values:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
   *(Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `VITE_*` variables.)*
4. To grant administrator privileges to a registered user, run in Supabase SQL Editor:
   ```sql
   INSERT INTO public.admin_roles (user_id, role)
   VALUES ('<AUTH_USER_UUID>', 'super_admin');
   ```

## Deploying to GitHub & Vercel

### Step 1: Push to GitHub
Note that `.gitignore` already excludes `.env`, `node_modules`, and `dist` so your secrets and build artifacts are never pushed.

1. Create a new repository on [GitHub](https://github.com/new) (for example, `povertybridge`).
2. From `C:\PROJECTS\a&t hackathon`, run (if Git is installed; otherwise install Git from https://git-scm.com/ or use GitHub Desktop):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: PovertyBridge full-stack app"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```

### Step 2: Deploy on Vercel
This repository includes `vercel.json` with SPA rewrites so React Router routes (`/schemes`, `/scholarships`, `/skills`, `/eligibility`, `/dashboard`, `/admin`) work seamlessly on page refresh.

1. Go to [Vercel](https://vercel.com/new) and import your GitHub repository.
2. Keep the detected **Vite** settings (`Build Command: npm run build`, `Output Directory: dist`).
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = `https://your-project-id.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `your-public-anon-key`
4. Click **Deploy**.
5. Once deployed, copy your `https://<your-app>.vercel.app` URL and add it under **Supabase Dashboard -> Authentication -> URL Configuration -> Site URL & Redirect URLs**.

## Local Development & Verification

```bash
npm install
npm run test     # Runs Vitest unit tests for states, i18n, and eligibility engine
npm run lint     # Runs TypeScript strict type-checking (tsc --noEmit)
npm run build    # Builds production bundle via TypeScript + Vite
npm run dev      # Starts local development server
```
