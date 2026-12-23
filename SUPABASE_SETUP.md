# TAWARLI — Supabase Migration & Setup Guide

This application has been migrated from Firebase (Firestore, Storage, Auth) to **Supabase** (PostgreSQL with Row Level Security, Supabase Storage bucket `tawarli-media`, and Supabase Auth Google Sign-In using PKCE).

Existing Firebase configuration files (`firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules`, `storage.rules`, `src/lib/firebase.ts`, and `FIREBASE_SETUP.md`) remain **preserved intact** until you verify the migration.

---

## 1. Schema Status
You confirmed `supabase/schema.sql` has been executed in your **TAWARLI** Supabase project. It defines:
- All 8 tables: `admins`, `site_content`, `site_drafts`, `services`, `projects`, `qualifications` (text-only, no image columns), `certifications`, `ventures`
- Validation constraints (enums, safe URL checks, array limits)
- Automatic `updated_at` triggers
- Spoof-resistant RLS helpers (`public.is_owner_email()`, `public.is_admin()`) checking `auth.users.email_confirmed_at IS NOT NULL`
- Public read strictly for `status = 'published'`, admin-only drafts (`site_drafts`), and admin-only writes
- Public-read / admin-write Storage bucket **`tawarli-media`** (10 MB cap; `image/jpeg`, `image/png`, `image/webp`, `image/avif`)

---

## 2. Where to Find Your Project URL & Publishable Key
1. Open your **TAWARLI** project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **Project Settings** (gear icon in the bottom-left sidebar).
3. Open **API Keys** (or **API** on the older dashboard layout):
   - **Project URL** (under **Project Settings → API** or **Data API**): copy the `https://<project-ref>.supabase.co` URL → set as **`VITE_SUPABASE_URL`**.
   - **Publishable key** (`sb_publishable_...` under **Project Settings → API Keys → Publishable key**, or the **anon / public** key under **Legacy API Keys**) → set as **`VITE_SUPABASE_PUBLISHABLE_KEY`** (the app also accepts `VITE_SUPABASE_ANON_KEY` if you prefer that name).

> **Important:** Never copy or expose any `sb_secret_...` or `service_role` key in frontend code or `VITE_*` variables. The app explicitly blocks secret/service_role keys in the browser.

Configure both variables in your environment (local `.env` or hosting/AI Studio environment settings):

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
```

---

## 3. Provision the Owner Account (Email & Password)
There is intentionally **no public Sign-Up form** and **no password or `service_role` key** in frontend code. Create the owner account securely inside Supabase Dashboard:

1. Open **Supabase Dashboard → Authentication → Sign In / Providers**.
   - Ensure **Email** provider is **Enabled**.
   - Disable **Allow new users to sign up** (under **Authentication → Sign In / Providers** or **User Signups**) so strangers cannot self-register.
2. Open **Authentication → Users → Add user → Create new user**.
   - **Email**: `sohaibgourayi@gmail.com`
   - **Password**: choose a strong unique password (store it in your password manager)
   - Check **Auto Confirm User** (`email_confirmed_at` is required by PostgreSQL RLS policies)
   - Click **Create user**.
3. *(Optional — register explicit owner row in `public.admins`)* Run this once in **SQL Editor**:

```sql
INSERT INTO public.admins (uid, email, role)
SELECT id, email, 'owner'
FROM auth.users
WHERE lower(email) = 'sohaibgourayi@gmail.com'
ON CONFLICT (uid) DO UPDATE SET role = 'owner';
```

To rotate/reset your password later, use **Authentication → Users → `sohaibgourayi@gmail.com`**.

---

## 4. Verify End-to-End After Adding Env Vars
1. Restart the app so Vite picks up `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Open `/#admin` and sign in with `sohaibgourayi@gmail.com` and the password you set in Supabase.
3. On the **Overview** tab, click **Import Website Defaults**.
4. Test draft saving, publishing, unpublishing, deletion, and uploading an image into `tawarli-media`.
5. Confirm that drafts are **not** visible on the public website while logged out, and published changes are visible.

Only after verifying all items above should you remove the legacy Firebase files and uninstall `firebase`.
