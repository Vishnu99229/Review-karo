# Changelog

All notable changes to ReviewKaro will be documented here.

## [0.1.0] - 2026-05-14 - Sprint 1: Foundation

### Added

- Next.js 14 app with TypeScript strict mode, pnpm, Tailwind, shadcn/ui-style components.
- Supabase local development setup with migrations and RLS.
- Email-based authentication via Supabase Auth.
- Onboarding flow capturing: business name, industry, city, owner phone (E.164), primary review platform.
- Persisted `profiles` and `businesses` tables with multi-tenant RLS isolation.
- Guarded dashboard shell with sidebar navigation.
- Placeholder pages: Overview, Reviews, Alerts, Feedback, Settings.
- Mobile-responsive layout with hamburger menu at <768px viewport.

### Security

- Row Level Security enabled on all Sprint 1 tables.
- RLS verification harness added for tenant isolation checks.
- No secrets in version control.

### Tech Debt

- Users cannot self-delete accounts yet. Required for DPDP Act / GDPR compliance; must be implemented before public launch.
- `scripts/verify-rls.ts` leaves local test users behind because Sprint 1 intentionally denies user-level deletes.

### Out Of Scope

- WhatsApp integration.
- Customer management.
- Rating router and customer-facing review pages.
- Alerts and owner notifications.
- Billing.
