# Solar Business Platform

Production-oriented solar energy business website, lead CRM, quotation builder, CMS, and private owner knowledge workspace serving **Safidon, Jind, and Panipat (Haryana)**.

All development, caches, runtime data, and uploaded images stay inside `D:\Desktop\Solar`.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Validation & Security:** Zod server-side schemas, HMAC-signed `HttpOnly` sessions, salted `scrypt` password hashing, magic-byte upload checks, rate limiting, anti-spam honeypot, duplicate-lead guard, CSV formula-injection protection
- **Production Database & Storage:** Supabase (PostgreSQL + Auth + Storage) via version-controlled SQL migrations in `supabase/migrations/`
- **Local Preview Fallback:** Atomic JSON store in `./data/local-store.json` (git-ignored) until Supabase credentials are connected

---

## Local Development (Strictly on D Drive)

In Windows PowerShell:

```powershell
cd D:\Desktop\Solar
$env:NPM_CONFIG_CACHE="D:\Desktop\Solar\.cache\npm"
$env:TEMP="D:\Desktop\Solar\.cache\tmp"
$env:TMP="D:\Desktop\Solar\.cache\tmp"
$env:NEXT_TELEMETRY_DISABLED="1"

Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### First-Time Admin Setup

1. Visit `http://localhost:3000/admin/login`.
2. Create your private **Owner** account (minimum 10 characters, uppercase, lowercase, and number).
3. No demo passwords or hardcoded credentials exist anywhere in the codebase.

---

## Attaching the Real Owner Photos & Details

Once you have the owner's real portrait, name, phone, WhatsApp, and business details:

1. Sign in at `/admin` → **Site & Owner Settings**.
2. Upload the authentic owner portrait (JPEG/PNG/WebP, max 5 MB — saved securely to `public/uploads/` locally or Supabase Storage in production).
3. Update Business Name (EN & Hindi), Phone, WhatsApp, Email, Address, Working Hours, Owner Name, Bio, and Quotation Tax Rate (GST).
4. Check **"Mark business details as verified"** and save. All editable placeholder badges update automatically across the public site.

---

## Connecting Supabase for Production

1. Create a Supabase project owned by the business owner.
2. Run SQL migrations in order:
   - `supabase/migrations/0001_initial_schema.sql` (normalized schema + RBAC + RLS on all tables)
   - `supabase/migrations/0002_storage_policies.sql` (`solar-public-media` and private `solar-private-docs` buckets)
3. Configure production environment variables (never commit `.env.local`):
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
   - `SESSION_SECRET` (random 32-byte hex)
   - `ALLOW_LOCAL_ADMIN_SETUP=false`
4. Provision the owner account via Supabase Auth and assign `role = 'owner'` in `public.profiles`.
5. Keep all domain, hosting, and database billing accounts owned by the business owner with least-privilege developer access.

---

## Key Documentation

See [docs/ARCHITECTURE_SECURITY_CHECKLIST.md](docs/ARCHITECTURE_SECURITY_CHECKLIST.md) for:
- Security checklist
- Missing client information checklist
- Integrations requiring credentials
- Future roadmap (AI/RAG assistant, customer tracking portal, automated WhatsApp, monitoring APIs)
