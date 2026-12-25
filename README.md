# Dental & Skin Clinic Website

A premium, animated clinic website with online appointment booking, role-based staff
dashboards, and a Supabase backend.

## Stack

- React + Vite + TypeScript + Tailwind CSS
- GSAP (ScrollTrigger), Framer Motion, Lenis smooth scroll
- Supabase: PostgreSQL, Auth, Row Level Security, atomic booking RPC
- React Router DOM, React Hook Form + Zod, Sonner toasts

## Getting started

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` (from your Supabase project settings), plus the optional
   clinic variables (`VITE_CLINIC_NAME`, `VITE_WHATSAPP_NUMBER`, `VITE_EMERGENCY_PHONE`,
   `VITE_GOOGLE_MAPS_URL`). Clinic contact details can also be managed at runtime from
   the admin dashboard settings page.
3. Run the dev server: `npm run dev`
4. Production build: `npm run build`

## Database

Migrations in `supabase/migrations/` are applied to the hosted Supabase project:

1. `001_initial_schema` — tables, indexes, double-booking EXCLUDE constraint
2. `002_rls_policies` — Row Level Security, role helpers, grants
3. `003_booking_function` — atomic `book_appointment` RPC (validates availability,
   leaves, holidays, booking window; prevents concurrent double-booking)
4. `004_seed_content` — clinic settings row, 16 treatments, sample doctor
   placeholders, weekly schedules, FAQs

## Creating the first admin account

1. Sign up at `/login` (first user can be created via the Supabase dashboard under
   Authentication, or through the sign-in flow).
2. A profile row is created automatically with the `receptionist` role.
3. Promote the account in the database:
   `UPDATE profiles SET role = 'admin' WHERE email = 'you@clinic.com';`
   (run in the Supabase SQL editor — role changes are intentionally not possible
   from the client for security).

Doctor accounts: create the auth user, set their profile role to `doctor`, then link
the doctor row: `UPDATE doctors SET user_account_id = '<auth-user-id>' WHERE id = '<doctor-id>';`

## Booking safety

Appointments are inserted only through the `book_appointment` database function, which
runs server-side validation and relies on a PostgreSQL exclusion constraint, so two
users attempting the same slot simultaneously cannot both succeed.

## Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel.
2. Framework preset: Vite. Build command: `npm run build`. Output: `dist`.
3. Add the environment variables from `.env.example` in Vercel project settings.
4. `vercel.json` rewrites all routes to `index.html` so nested routes refresh correctly.
5. In Supabase Auth settings, add your production domain to the allowed redirect URLs.

## Content and imagery notes

- Doctor profiles are clearly-labeled sample placeholders until the clinic supplies
  verified identities and credentials.
- Before/after gallery entries use illustrative demo imagery; real patient photos
  require documented consent and are approved via the dashboard.
- Medical content is general education, not personalized advice, and should be
  reviewed by qualified clinic professionals before production use.
