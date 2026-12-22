# TAWARLI Admin Dashboard — Firebase Setup & Deployment Guide

Your TAWARLI project is connected to Firebase project **`authentic-module-qdrm3`** (config stored in `firebase-applet-config.json`).

## What Is Already Configured & Deployed
- **Firestore Enterprise Database**: `ai-studio-tawarli-c487c9b9-bfcd-43f6-8def-2d54111a9ed2`
- **Firestore Security Rules (`firestore.rules`)**: ESLint-verified and deployed.
  - Public visitors can only read documents where `status == 'published'`.
  - Drafts in `/site_drafts` and all unpublished items are strictly admin-only.
  - Only verified owner email (`sohaibgourayi@gmail.com`) or UIDs added to `/admins/{uid}` by the owner can create, update, or delete records.
- **Firebase Authentication**: Google Sign-In (`GoogleAuthProvider` via popup) is provisioned. No passwords or secrets exist in frontend code.

## Remaining Steps Before Image Uploads & Production Launch

1. **Enable Firebase Storage & Deploy `storage.rules`**
   - Open [Firebase Console → Storage](https://console.firebase.google.com/project/authentic-module-qdrm3/storage) and click **Get Started**.
   - Deploy the included `storage.rules` file via Firebase CLI:
     ```bash
     npm install -g firebase-tools
     firebase login
     firebase use authentic-module-qdrm3
     firebase deploy --only storage
     ```
     (Or paste the contents of `storage.rules` directly into the Firebase Console → Storage → Rules tab.)
   - Bucket configured: `authentic-module-qdrm3.firebasestorage.app`.

2. **Check Authorized Domains for Sign-In**
   - Go to **Firebase Console → Authentication → Settings → Authorized domains**.
   - Ensure your preview and production custom domains are listed (otherwise Google Sign-In returns `auth/unauthorized-domain`).

3. **First Login & Initial Data Sync**
   - Open `/#admin` (or click the **Admin** lock link in the website footer).
   - Sign in with **`sohaibgourayi@gmail.com`**.
   - On the **Overview** tab, click **Import Website Defaults** once to copy your current homepage, 7 services, 6 demo projects, founder profile, 3 academic degrees, HP LIFE certificate, GR AUDITNA venture, contact details, social links, and EN/FR/AR translations into Firestore as editable published records.

4. **Upload Original Media (Now Exclusively Admin-Managed)**
   - **Founder Portrait**: Admin → *Founder & Portrait* → upload original photo → **Publish Changes**.
   - **HP LIFE Certificate Image**: Admin → *Certificates* → Edit *Social Media Marketing* → upload original certificate → **Publish**.
   - **Portfolio Galleries**: Admin → *Portfolio Projects* → upload cover image and up to 12 gallery images per project.

5. **Optional: Enabling Email/Password Login**
   - Google Sign-In is pre-configured automatically. If you also want Email/Password login in the future, enable it under **Firebase Console → Authentication → Sign-in method** and create your verified user account manually in the console.

6. **Review & Test Security Rules**
   - Review `security_spec.md` and `firestore.rules.test.ts` before sharing broadly.
   - To run local emulator rules tests, install `@firebase/rules-unit-testing` and run against the Firebase Local Emulator Suite.
   - Remember: when adding any secondary admin to `/admins/{uid}` in Firestore, also update `storage.rules` if they need image upload permissions.
