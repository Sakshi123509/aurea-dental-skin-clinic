# Project memory

## Product intent & audience

- Portfolio-grade clinic website for a medical/aesthetic treatments clinic, built to be production-worthy: public marketing site + patient booking + staff tooling.
- Audiences: prospective patients (browse treatments, doctors, results, FAQ), patients (booking wizard), staff (admin, receptionist, doctor roles).

## Brand personality & voice

- Polished and premium; placeholder doctor profiles are clearly labeled as such, and honesty in demo content is valued (e.g., seed data marked as samples).

## Visual design & UX direction

- Vite + React + Tailwind, JSX, lucide-react icons (logos use lucide icons); `@/` alias for imports.
- GSAP used for animation via a custom `gsapConfig` module (noted: it does not re-export `useGSAP`).
- Public site: animated hero home, treatments, doctors, before/after image slider, testimonials, FAQ, contact, patient guide, gallery, legal pages — all wired through working navigation.
- Booking is a seven-step wizard: department → treatment → doctor → date → time slot → details → confirmation; blocks past dates, holidays, and doctor leave days.

## Decisions, constraints & rationale

- Stack: vite-react; routing via React Router with lazy-loaded route components; a shared layout uses `Outlet`.
- Past crash cause: `App.tsx` routing referenced the Treatments page incorrectly and used `Outlet` without importing it; router was rewritten cleanly. Treatments route component reads `department` from route params instead of requiring a prop (resolver variance made `satisfies` typing awkward — avoided).
- Booking writes go through a secure database function that atomically prevents double-booking under concurrent requests.
- Role-based access: admins manage treatments, doctors, availability/leave, reviews, inquiries, clinic settings; receptionists manage appointments and inquiries; doctors see only their own appointments. Sign-in at `/login`.
- Database: four migrations applied (schema, RLS policies, atomic booking function, seed content — 16 treatments, sample doctors, schedules, FAQs).
- First admin is promoted manually via the database, deliberately not exposed in the app (security).
- Auth credentials, tokens, or recovery values are never stored in project memory or code; README documents first-admin setup and Vercel deployment.

## Open questions & assumptions

- Live booking flow and sign-in have not been verified in the running preview — needs a manual browser pass before sharing the demo.
- Seed doctor profiles are placeholders; real clinic content may replace them later.