# Office Buddy

A full-stack, free car and bike commute-sharing community restricted to Vadodara, Gujarat. Built with Next.js App Router, TypeScript, Tailwind CSS, Supabase Postgres and Drizzle ORM.

## Run locally

1. Create a free Supabase project and copy `.env.example` to `.env` (or use the existing local Postgres `DATABASE_URL` in the sandbox).
2. Set the pooled Supabase Postgres URL as `DATABASE_URL`. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; no service key is ever shipped to the browser.
3. Install dependencies with `npm install`, create tables with `npx drizzle-kit push`, then apply `supabase/migrations/0001_office_buddy_security.sql` with the Supabase CLI.
4. Start with `npm run dev`. The health route seeds the idempotent preview community unless `SEED_DEMO_DATA=false`.

The preview login is `demo@officebuddy.in` with password `OfficeBuddy1` when demo seeding is enabled. It contains a real incoming request, an accepted booking, chat, history and a review so each workflow can be tested. Other seeded profiles cannot be used for impersonation unless their shared preview password is explicitly used; disable demo data in a production community.

## Architecture and security

- Drizzle sends typed SQL to the same Supabase Postgres database. `@supabase/supabase-js` provides a server-only Supabase admin client and configuration detection; it is never exposed client-side.
- Authentication uses database-backed random 256-bit sessions in HTTP-only, SameSite=Strict, production-Secure cookies. Only SHA-256 session-token hashes are stored. Passwords use Node's memory-hard `scrypt` with a unique salt.
- Mutations validate same-origin requests and Zod schemas. Auth, messaging, password and reporting endpoints have rate limits. Security headers disable framing, geolocation, payment and device capabilities.
- RLS and revoked direct table grants form a second boundary on Supabase. Public reads go through serializers; private data checks ride participation on every API request. Password changes revoke old sessions.
- Accepting a booking and reserving one-time seats is transactional and capacity-checked. Weekly requests carry an `instanceDate`; capacity is summed per departure, so Monday bookings do not consume Tuesday seats. Cancelling restores one-time inventory.
- Public APIs never return password hashes, email, private phone numbers or vehicle registrations. Confirmed counterparts receive phone/registration details. WhatsApp requires the counterpart's explicit opt-in.
- Reviews require an accepted, departed shared ride and a unique reviewer/reviewee pair. Reports are private, validated and rate-limited.

## Core checks

```sh
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

There is no payment integration by design: all rides are ₹0, with no fares, commissions or fuel contributions.
