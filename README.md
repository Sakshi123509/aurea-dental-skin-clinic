# 🦷✨ Aurea Dental & Skin Clinic — Full-Stack Healthcare & Appointment Web Application

A production-ready, responsive, full-stack Dental & Skin Aesthetic Clinic web application featuring a clean medical luxury design, GSAP ScrollTrigger animations, multi-step online appointment booking with double-booking protection, interactive before/after treatment comparisons, WhatsApp integration, and a role-based Admin, Doctor, and Receptionist Dashboard.

🔗 **Live Demo:** [https://aurea-dental-skin-clinic.vercel.app](https://aurea-dental-skin-clinic.vercel.app)

---

## ✨ Key Features

### 🌐 Public Clinic Website (15+ Complete Pages)
* **Medical Luxury UI & GSAP Animations:** Clean clinical aesthetic with **Manrope**, **Inter**, and **DM Serif Display** typography, GSAP word-by-word headline reveals, image clip-path transitions, Framer Motion micro-interactions, and Lenis smooth scrolling.
* **Dental & Skin Care Catalog:** Categorized treatments (*Dental:* Root Canal, Dental Implants, Braces, Clear Aligners, Teeth Whitening, Smile Makeover | *Skin:* Laser Hair Reduction, Acne & Scar Treatment, HydraFacial, Pigmentation, Anti-Aging) with session durations, recovery guidance, and dynamic treatment detail pages.
* **Specialist Doctor Profiles:** Detailed profiles displaying degrees (`BDS`, `MDS`, `MD Dermatology`), experience, languages spoken, consultation timings, and direct booking links.
* **Multi-Step Online Appointment Booking Wizard:**
  * Guided flow: **Department → Treatment → Doctor → Date → Time Slot → Patient Details → Confirmation**.
  * Disables past dates, respects clinic holidays and doctor schedules, prevents concurrent double bookings using atomic PostgreSQL RPC transactions, and generates a unique human-readable **Appointment ID** with a one-click **WhatsApp Confirmation** link.
* **Interactive Before & After Gallery:** Touch-friendly draggable image comparison slider with category filters and explicit patient consent/illustrative disclaimers.
* **Patient Testimonials, FAQs & Clinic Location:** Admin-approved patient reviews, expandable FAQ accordions, embedded Google Maps directions (`Plot No. 16, Chaturbhuj Layout, Nagpur`), and floating WhatsApp + Emergency Contact shortcuts.

### 🔐 Role-Based Clinical Dashboard (`/dashboard` & `/login`)
* **Supabase Auth & Row Level Security (RLS):** Role-based access control supporting **Admin**, **Doctor** (views assigned appointments), and **Receptionist** (manages bookings).
* **Dashboard Overview:** Real-time metrics for today's appointments, pending requests, confirmed/completed bookings, active doctors, treatments, and patient inquiries.
* **Appointment Manager:** Search and filter by doctor, department, or date; confirm, reschedule, complete, or cancel appointments with full status history tracking and one-click WhatsApp reminders.
* **Clinic Content & Schedule CRUD:** Full Create, Read, Update, and Delete management for treatments, doctor profiles, weekly availability/breaks/leave dates, review moderation, inquiries, and clinic settings.

---

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router DOM, Lucide React
* **Animations:** GSAP (`@gsap/react`, ScrollTrigger), Framer Motion, Lenis Smooth Scroll
* **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`, Sonner
* **Backend & Database:** Supabase (PostgreSQL, Authentication, Row Level Security, Storage, Atomic RPC Functions)
* **Deployment:** Vercel

---

## 📂 Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── animations/             # GSAP ScrollTrigger & motion configurations
│   ├── assets/                 # Curated clinic photography & icons
│   ├── components/
│   │   ├── booking/            # Multi-step BookingWizard & slot selectors
│   │   ├── common/             # Navbar, Footer, Preloader, WhatsAppButton, EmergencyContact
│   │   ├── doctors/            # DoctorCard & profile components
│   │   ├── gallery/            # Interactive BeforeAfterSlider & GalleryModal
│   │   ├── home/               # Hero, TrustSection, TreatmentCategories, FeaturedDoctors, LocationSection
│   │   ├── treatments/         # TreatmentCard, TreatmentDetails & filters
│   │   └── ui/                 # Accordion, Modal, Loader, EmptyState
│   ├── context/                # AuthContext for role-based session handling
│   ├── dashboard/              # Protected Admin, Doctor & Receptionist views
│   ├── hooks/                  # Custom GSAP, scroll reveal & settings hooks
│   ├── layouts/                # PublicLayout & dashboard layouts
│   ├── pages/                  # Public & legal pages (Home, Treatments, Doctors, Appointment, etc.)
│   ├── services/               # Supabase client, publicService & adminService
│   └── utils/                  # Validators, date helpers & formatters
├── supabase/
│   └── migrations/             # PostgreSQL schema, RLS policies, indexes & atomic booking functions
├── .env.example
```


## 🚀 Getting Started Locally

1. Clone the repository

```
git clone https://github.com<your-username>/aurea-dental-skin-clinic.git
cd aurea-dental-skin-clinic
```

2. Install dependencies

```
npm install
```

3. Configure Environment Variables

Create a .env file in the root directory based on .env.example:
env
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_CLINIC_NAME="Aurea Dental & Skin Clinic"
VITE_WHATSAPP_NUMBER=919876543210
VITE_EMERGENCY_PHONE=+919876543210
VITE_GOOGLE_MAPS_URL=https://google.com
```

4. Set Up Database

Run the SQL migration scripts inside supabase/migrations/ in your Supabase SQL Editor to create all tables, Row Level Security policies, booking RPC functions, and initial seed records.

5. Start the Development Server

```
npm run dev
```
Open http://localhost:5173 in your browser.

🌐 Deployment (Vercel)

1. Push your repository (aurea-dental-skin-clinic) to GitHub.
2. Import the repository into Vercel.
3. Add all VITE_* environment variables in Project Settings → Environment Variables.
4. Deploy using npm run build as the build command and dist as the output directory.

📄 Medical Disclaimer & License

• Note: Placeholder doctor credentials, illustrative before/after imagery, and sample patient reviews are used for portfolio demonstration purposes until replaced with verified, consented clinic data.
• Licensed under the MIT License.
```
├── package.json
├── vercel.json
└── vite.config.ts
```
