# ReviewKaro

WhatsApp-first review management for Indian SMBs.

## Sprint 1 Scope

- Next.js 14 App Router with TypeScript strict mode.
- Tailwind CSS and shadcn/ui-style components.
- Supabase local configuration, migrations, Auth, and RLS.
- Email-only signup/login.
- Minimal persisted business onboarding.
- Guarded dashboard shell with placeholder pages.

## Local Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Start Supabase locally:

   ```bash
   pnpm dlx supabase start
   ```

3. Copy the local Supabase API URL and anon key into `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

4. Reset the local database and apply migrations:

   ```bash
   pnpm dlx supabase db reset
   ```

5. Start the app:

   ```bash
   pnpm dev
   ```

Open `http://localhost:3000`.

## Useful Supabase Commands

```bash
pnpm dlx supabase start
pnpm dlx supabase status
pnpm dlx supabase db reset
pnpm dlx supabase stop
```

## Sprint Boundary

Sprint 1 does not include WhatsApp sends/webhooks, rating routing, customer management, alerts, billing, or AI reply generation.
