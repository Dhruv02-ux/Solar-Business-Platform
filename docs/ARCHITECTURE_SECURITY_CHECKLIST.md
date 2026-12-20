# Architecture, Security Checklist & Delivery Notes

## 1. Security Checklist

- [x] **No hardcoded secrets or demo passwords** in source code.
- [x] **No public admin registration** (local one-time setup restricted behind `ALLOW_LOCAL_ADMIN_SETUP` and disabled automatically when already initialized or in production).
- [x] **Password hashing** uses per-user salted `crypto.scryptSync` + `crypto.timingSafeEqual`.
- [x] **Session cookies** are `HttpOnly`, `SameSite=Lax`, HMAC-SHA256 signed, expiring after 12 hours (`Secure` in production).
- [x] **Role-Based Access Control (RBAC)** enforced server-side on every API action (`owner`, `admin`, `manager`, `employee`). Employees only receive assigned leads.
- [x] **Row Level Security (RLS)** enabled across all 19 PostgreSQL tables in `supabase/migrations/0001_initial_schema.sql`.
- [x] **Server-side validation** via Zod on all forms, CMS mutations, quotations, and staff creation.
- [x] **Anti-spam & rate limiting** on public lead form (`POST /api/leads`) and auth (`POST /api/auth`) with hidden honeypot + 10-minute duplicate detection.
- [x] **File upload validation** (`POST /api/admin/upload`) verifies real image magic bytes (JPEG/PNG/WebP), caps at 5 MB, and generates UUID filenames.
- [x] **CSV export protection** neutralizes Excel formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
- [x] **HTTP security headers** (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.ts`.
- [x] **Safe embeds** use `youtube-nocookie.com` after strict video ID regex parsing.
- [x] **`.gitignore`** excludes `.env*`, `data/local-store.json`, `data/local-auth.json`, and `public/uploads/*`.

### Before Production Deployment
- [ ] Run `npm audit` and resolve any high/critical advisories.
- [ ] Set `ALLOW_LOCAL_ADMIN_SETUP=false` in production.
- [ ] Wire multi-region rate limiter (e.g., Upstash Redis / WAF) if deployed across serverless edge instances.
- [ ] Enable Supabase Auth MFA for Owner/Admin accounts.
- [ ] Configure automated daily PostgreSQL backups in Supabase.
- [ ] Attach error monitoring (e.g., Sentry) once client account is created.
- [ ] Test RLS policies directly with non-admin JWT tokens against Supabase staging.

---

## 2. Missing Client Information (Required Before Public Launch)

1. Verified business name (English & Hindi) and logo file.
2. Authentic owner photograph(s), full name, approved bio & site work photos.
3. Confirmed phone number, WhatsApp Business number, official email, office/warehouse address & working hours.
4. Verified team member names, designations, photos and consent to display.
5. Real product brand list, model numbers, efficiency/wattage/warranty datasheets & ALMM verification.
6. Authentic project portfolio photographs, capacities, locations, dates and customer consent.
7. Customer testimonials with written permission (none fabricated).
8. Confirmed GST/tax rate and legal quotation terms & conditions.
9. Final reviewed Privacy Policy wording.
10. List of services actually offered (enable/disable in Admin CMS).
11. Verified YouTube educational video URLs (none re-uploaded).

---

## 3. Integrations Boundary (Awaiting Credentials)

- **Supabase PostgreSQL / Auth / Storage:** Migration files ready; currently running in D-drive Local Preview Storage mode.
- **Analytics:** Disabled by default (`NEXT_PUBLIC_ANALYTICS_ENABLED=false`) until privacy-conscious provider is chosen and consented.
- **Custom Domain & HTTPS Hosting:** Ready for Vercel / Node commercial hosting once owner account is connected.
- **Transactional Email / WhatsApp API notifications:** Intentionally kept as clean click-to-chat boundary until provider credentials are supplied.

---

## 4. Future Roadmap (Cleanly Extensible)

1. **AI Solar Knowledge / RAG Assistant** (reads structured `articles`, `products`, and `knowledge_notes` without schema rewrite).
2. **Customer Installation Progress Portal** (authenticated customer view linked to `projects`).
3. **Automated Industry News Curation** (scheduled review queue feeding `draft` articles for human approval).
4. **Online Payment Integration** (milestones tied to `quotations`).
5. **Maintenance / AMC Reminders** (scheduled reminders from `completion_date`).
6. **Inverter Monitoring API Integrations** (live generation panels replacing placeholder states).
