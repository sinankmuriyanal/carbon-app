# Carbon App — Project Bible
> Version 1.1 | April 2026 | Prepared for client presentation

---

## Git & GitHub Workflow

### Repository
- GitHub repo: `sinankmuriyanal/carbon-app`
- Primary branch: `main`
- Never force-push `main`. Never commit `.env` or secrets.

### Commit Rules
- Commit after every meaningful unit of work (new feature, bug fix, config change, scaffold step).
- Push at natural session breaks and always before the conversation ends.
- Commit message format (imperative, ≤72 chars):
  ```
  <short summary>

  - optional bullet explaining what changed and why

  Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
  ```
- After each commit, update `CHANGELOG.md` under the `[Unreleased]` section.

### Changelog Policy
- `CHANGELOG.md` is kept at the project root.
- Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
- Every commit that adds, changes, fixes, or removes something user-visible gets a CHANGELOG entry.
- Entries go under `## [Unreleased]`. On release, the unreleased block is renamed to the version + date.

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Tech Stack](#3-tech-stack)
4. [Database Schema](#4-database-schema)
5. [Pages & Screens](#5-pages--screens)
6. [User Journey](#6-user-journey)
7. [Admin Journey](#7-admin-journey)
8. [Use Cases](#8-use-cases)
9. [Feature List](#9-feature-list)
10. [Subscription Tiers](#10-subscription-tiers)
11. [UK-Specific Challenges](#11-uk-specific-challenges)
12. [Trade-offs & Decisions](#12-trade-offs--decisions)
13. [Delivery Milestones](#13-delivery-milestones)
14. [Open Questions for Client](#14-open-questions-for-client)

---

## 1. Executive Summary

**Product Name:** Carbon App (working title)
**Market:** United Kingdom — Small and Medium Businesses (SMBs)
**Problem:** UK businesses struggle to track, calculate, and report their carbon emissions from
utility bills. The process is manual, error-prone, and time-consuming.

**Solution:** A SaaS web application where businesses upload utility bills (electricity, gas,
water, fuel/fleet). The platform automatically extracts key data using AI/OCR, calculates the
associated CO2 equivalent emissions using official UK emission factors, displays a live
dashboard, and generates professional PDF reports.

**Who It's For:**
- SMBs looking to understand their carbon footprint
- Businesses preparing for Net Zero targets
- Companies required to report under SECR (Streamlined Energy and Carbon Reporting)
- Sustainability managers, finance teams, and operations leads

**Business Model:** Monthly SaaS subscription — £29/month (Starter) and £99/month (Business)
with a limited free tier to drive sign-ups.

**Target Timeline:** 4–8 weeks to MVP launch

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
│              Next.js 14 (App Router) — React UI                 │
└─────────────────┬───────────────────────────────────────────────┘
                  │ HTTPS
┌─────────────────▼───────────────────────────────────────────────┐
│                     VERCEL (Deployment)                         │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │            Next.js API Routes (Serverless)              │    │
│  │  /api/auth  /api/upload  /api/calculate  /api/reports   │    │
│  │  /api/admin  /api/billing  /api/webhooks/stripe         │    │
│  └──────┬──────────────┬────────────────────┬─────────────┘    │
└─────────┼──────────────┼────────────────────┼──────────────────┘
          │              │                    │
┌─────────▼──────┐  ┌────▼──────────┐  ┌─────▼──────────────────┐
│   SUPABASE     │  │  OCR SERVICE  │  │       STRIPE           │
│                │  │               │  │                        │
│ • Auth         │  │ Mindee API    │  │ • Subscriptions        │
│ • PostgreSQL   │  │   or          │  │ • Webhooks             │
│ • File Storage │  │ Eden AI API   │  │ • Customer Portal      │
│ • Row Level    │  │               │  │ • £29 / £99 tiers      │
│   Security     │  │ Extracts:     │  │                        │
│                │  │ • kWh/m³/L    │  └────────────────────────┘
└────────────────┘  │ • Amount (£)  │
                    │ • Bill date   │  ┌────────────────────────┐
                    │ • Supplier    │  │    EMAIL SERVICE       │
                    └───────────────┘  │   Resend / SendGrid   │
                                       │ • Welcome emails       │
                                       │ • Report delivery      │
                                       │ • Invoice emails       │
                                       └────────────────────────┘
```

### Data Flow: Bill Upload to Report

```
User uploads PDF
      │
      ▼
Supabase Storage (secure, private bucket)
      │
      ▼
OCR API (Mindee/Eden AI) — extracts: kWh, £ amount, date, supplier
      │
      ▼
Calculation Engine — applies emission factors:
  • Electricity: kWh × 0.23319 kgCO2e/kWh (DEFRA 2024)
  • Gas:         kWh × 0.18254 kgCO2e/kWh (DEFRA 2024)
  • Water:       m³  × 0.149   kgCO2e/m³   (DEFRA 2024)
  • Diesel:      L   × 2.51098 kgCO2e/L    (DEFRA 2024)
      │
      ▼
Results saved to PostgreSQL (calculations table)
      │
      ▼
Dashboard updates in real-time
      │
      ▼
PDF Report generated on demand (react-pdf)
```

---

## 3. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | Next.js 14 (App Router) | Full-stack framework, SSR/SSG, API routes, Vercel-native |
| UI Components | Tailwind CSS + shadcn/ui | Rapid professional UI, accessible components out of the box |
| Charts | Recharts | Lightweight, React-native charting for dashboard |
| Backend | Next.js API Routes | Serverless, no separate server to manage, zero extra cost |
| Database | Supabase (PostgreSQL) | Free tier, built-in auth, file storage, real-time, Row Level Security |
| Auth | Supabase Auth | Email/password, magic links, session management — no extra service needed |
| File Storage | Supabase Storage | Secure private buckets, CDN delivery, integrated with auth |
| OCR | Mindee API | Pre-trained models for utility bills; better accuracy than general OCR |
| Calculations | Server-side TypeScript | Deterministic, auditable, no external dependency |
| PDF Reports | react-pdf / @react-pdf/renderer | Generate branded PDFs server-side or client-side |
| Payments | Stripe | Market standard, excellent UK support, strong webhooks |
| Email | Resend | Developer-friendly, reliable, good free tier |
| Deployment | Vercel | Seamless Next.js deployment, auto-scaling, UK CDN edge nodes |
| Monitoring | Vercel Analytics + Sentry | Error tracking and performance monitoring |

### Why NOT a Separate Node.js Backend
The spec mentions Node.js backend, but Next.js API Routes are effectively Node.js running
serverless. A separate backend (e.g., Express on Railway/Render) adds:
- Another service to manage and pay for
- CORS complexity
- More environment variables
- Longer cold-start risk

For this scope, API Routes are the right call. Can be extracted later if scale demands it.

---

## 4. Database Schema

```sql
-- Users are managed by Supabase Auth (auth.users table)
-- We extend with a profiles table

CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id),
  company_name      TEXT,
  company_size      TEXT,           -- 'micro' | 'small' | 'medium'
  industry          TEXT,
  role              TEXT,           -- 'admin' | 'user'
  subscription_tier TEXT DEFAULT 'free', -- 'free' | 'starter' | 'business'
  stripe_customer_id TEXT UNIQUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE subscriptions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID REFERENCES profiles(id),
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id      TEXT,
  tier                 TEXT,        -- 'starter' | 'business'
  status               TEXT,        -- 'active' | 'canceled' | 'past_due'
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE documents (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES profiles(id),
  file_name    TEXT NOT NULL,
  file_path    TEXT NOT NULL,       -- Supabase Storage path
  file_size    INTEGER,
  bill_type    TEXT NOT NULL,       -- 'electricity' | 'gas' | 'water' | 'fuel'
  supplier     TEXT,                -- extracted by OCR
  bill_date    DATE,                -- extracted by OCR
  status       TEXT DEFAULT 'pending', -- 'pending' | 'processing' | 'done' | 'error'
  ocr_raw      JSONB,               -- raw OCR response stored for audit
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE calculations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     UUID REFERENCES documents(id),
  user_id         UUID REFERENCES profiles(id),
  bill_type       TEXT NOT NULL,
  usage_value     NUMERIC,          -- e.g. 450 (kWh)
  usage_unit      TEXT,             -- 'kWh' | 'm3' | 'L'
  cost_gbp        NUMERIC,          -- e.g. 104.95
  emission_factor NUMERIC,          -- e.g. 0.23319 (kgCO2e per unit)
  co2_kg          NUMERIC,          -- calculated: usage_value × emission_factor
  period_start    DATE,
  period_end      DATE,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE emission_factors (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fuel_type      TEXT NOT NULL,     -- 'electricity' | 'gas' | 'water' | 'diesel' | 'petrol'
  factor_value   NUMERIC NOT NULL,  -- kgCO2e per unit
  unit           TEXT NOT NULL,     -- 'kWh' | 'm3' | 'L'
  source         TEXT,              -- 'DEFRA 2024' | 'BEIS 2024'
  valid_from     DATE,
  valid_to       DATE,
  is_active      BOOLEAN DEFAULT TRUE,
  updated_by     UUID REFERENCES profiles(id),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reports (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES profiles(id),
  title        TEXT,
  period_start DATE,
  period_end   DATE,
  total_co2_kg NUMERIC,
  file_path    TEXT,               -- Supabase Storage path for generated PDF
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

**Row Level Security (RLS):** All tables have RLS enabled. Users can only read/write their
own rows. Admins have a special role bypassing RLS via a `service_role` key on the server.

---

## 5. Pages & Screens

### Public Pages (unauthenticated)
| Route | Page | Purpose |
|---|---|---|
| `/` | Landing Page | Marketing — hero, features, pricing, CTA |
| `/auth/login` | Login | Email/password sign-in |
| `/auth/signup` | Sign Up | Account creation + company details |
| `/auth/forgot-password` | Forgot Password | Send reset email |
| `/auth/reset-password` | Reset Password | Set new password via link |
| `/pricing` | Pricing Page | Tier comparison, upgrade CTAs |
| `/privacy` | Privacy Policy | UK GDPR requirement |
| `/terms` | Terms of Service | Legal requirement |

### Authenticated User Pages
| Route | Page | Purpose |
|---|---|---|
| `/dashboard` | Dashboard | Overview cards, recent activity, charts |
| `/dashboard/upload` | Upload Bills | Drag-and-drop PDF uploader |
| `/dashboard/calculations` | Calculations History | All past uploads + results table |
| `/dashboard/calculations/[id]` | Calculation Detail | Single calculation breakdown |
| `/dashboard/reports` | Reports | List of generated reports, create new |
| `/dashboard/reports/[id]` | Report View | Preview and download a report |
| `/dashboard/billing` | Billing | Current plan, usage, upgrade/downgrade, invoices |
| `/dashboard/settings` | Account Settings | Profile, company info, password change |

### Admin Pages (platform owner only)
| Route | Page | Purpose |
|---|---|---|
| `/admin` | Admin Dashboard | Platform-wide stats: users, revenue, uploads |
| `/admin/users` | User Management | List all users, view profiles, toggle status |
| `/admin/users/[id]` | User Detail | Individual user activity, subscription, usage |
| `/admin/subscriptions` | Subscriptions | All active/cancelled subscriptions, MRR |
| `/admin/emission-factors` | Emission Factors | View/edit DEFRA emission factors per fuel type |
| `/admin/documents` | Documents | Platform-wide document uploads log |
| `/admin/settings` | Platform Settings | OCR API key, Stripe keys, feature flags |

---

## 6. User Journey

### 6.1 New User Onboarding

```
1. DISCOVERY
   User finds the platform via search/referral
   → Visits landing page (/)
   → Reads features and pricing
   → Clicks "Get Started Free"

2. SIGN UP (/auth/signup)
   → Enters: email, password, company name, industry, company size
   → Receives verification email (Supabase sends this automatically)
   → Clicks email link → account activated

3. FIRST LOGIN (/auth/login)
   → Enters credentials
   → Redirected to /dashboard
   → Sees onboarding banner: "Upload your first bill to get started"

4. FIRST UPLOAD (/dashboard/upload)
   → Clicks "Upload Bill"
   → Selects bill type: Electricity / Gas / Water / Fuel
   → Drags & drops PDF (or clicks to browse)
   → Sees file preview and file name
   → Clicks "Calculate"
   → Sees loading spinner: "Extracting data from your bill..."
   → OCR runs server-side (2–5 seconds)
   → Results appear:
       ┌──────────────────────────────────┐
       │  Bill: British Gas – Jan 2026    │
       │  Usage:    450 kWh               │
       │  Cost:     £104.95               │
       │  CO2:      104.9 kgCO2e          │
       │  Equiv:    ~4 long-haul flights  │
       └──────────────────────────────────┘
   → Option: "Download Result" or "Go to Dashboard"

5. DASHBOARD (/dashboard)
   → Sees updated summary cards:
       • Total CO2 this month
       • Total CO2 this year
       • Total spend (£)
       • Number of bills processed
   → Sees bar chart: CO2 by month
   → Sees recent uploads table

6. GENERATE REPORT (/dashboard/reports)
   → Clicks "Generate New Report"
   → Selects date range (e.g., Jan 2026 – Mar 2026)
   → Selects bill types to include
   → Clicks "Generate PDF Report"
   → PDF downloads with:
       • Company name + logo placeholder
       • Total emissions breakdown
       • Month-by-month chart
       • Emission factor sources (DEFRA)
       • Recommendations section

7. HIT FREE TIER LIMIT
   → Tries to upload 4th bill (free limit = 3 bills/month)
   → Sees upgrade prompt: "Upgrade to Starter for unlimited uploads"
   → Clicks "Upgrade" → /dashboard/billing

8. UPGRADE (/dashboard/billing)
   → Sees plan comparison
   → Clicks "Upgrade to Starter (£29/month)"
   → Redirected to Stripe Checkout
   → Enters card details
   → Returns to dashboard with "Starter" badge
   → Feature unlocked immediately
```

### 6.2 Returning User Flow
```
Login → Dashboard → Upload Bills → View History → Download Reports → Manage Billing
```

---

## 7. Admin Journey

```
1. ADMIN LOGIN
   → Same /auth/login page
   → Role check: if profiles.role = 'admin', redirect to /admin
   → Non-admins are blocked from /admin routes

2. ADMIN DASHBOARD (/admin)
   → Platform stats cards:
       • Total registered users
       • Active subscriptions (Starter + Business)
       • Monthly Recurring Revenue (MRR)
       • Total bills processed today / this month
       • OCR error rate (%)
   → Recent signups table
   → Revenue chart (MRR trend)

3. USER MANAGEMENT (/admin/users)
   → Searchable/filterable table of all users
   → Columns: Name, Company, Email, Plan, Joined, Last Active, Actions
   → Actions: View profile, Suspend account, Manually upgrade/downgrade tier
   → Click user row → /admin/users/[id]
       • Full activity log
       • All uploaded documents
       • Calculation history
       • Subscription history
       • Manual override options

4. SUBSCRIPTION MANAGEMENT (/admin/subscriptions)
   → All Stripe subscriptions synced via webhooks
   → Filter by: active, cancelled, past_due, trialing
   → Manual refund trigger (opens Stripe dashboard)
   → Export to CSV

5. EMISSION FACTORS (/admin/emission-factors)
   → Table of all fuel types and current DEFRA factors
   → Edit factor inline (e.g., update electricity from 0.23319 to 0.20705 when DEFRA updates)
   → Set valid_from / valid_to dates for historical accuracy
   → Save → applies to all future calculations
   → Audit log: who changed what and when

6. PLATFORM SETTINGS (/admin/settings)
   → OCR API key management (Mindee/Eden AI)
   → Stripe webhook secret
   → Email provider API key
   → Feature flags: enable/disable features per tier
   → Free tier limits (e.g., max 3 uploads/month)
```

---

## 8. Use Cases

| # | Use Case | Actor | Description |
|---|---|---|---|
| UC-01 | Sign up and verify account | New user | Register, receive email, activate account |
| UC-02 | Upload electricity bill | User | Upload PDF, trigger OCR, see kWh and CO2 result |
| UC-03 | Upload gas bill | User | Same as UC-02 but for gas — uses different emission factor |
| UC-04 | Upload water bill | User | Extract m³ usage, calculate water-related emissions |
| UC-05 | Upload fuel/fleet bill | User | Extract litres, calculate diesel/petrol emissions |
| UC-06 | View dashboard | User | See totals, trends, and upload history |
| UC-07 | Generate PDF report | User | Select date range, download branded report |
| UC-08 | Compare emissions over time | User | View month-on-month CO2 trend on chart |
| UC-09 | Manage subscription | User | Upgrade, downgrade, or cancel via Stripe portal |
| UC-10 | Download invoice | User | Download Stripe-generated invoice for accounting |
| UC-11 | Reset password | User | Request email link to reset password |
| UC-12 | View all users | Admin | Search, filter, and inspect all registered users |
| UC-13 | Suspend a user | Admin | Disable a bad-actor account without deleting data |
| UC-14 | Update emission factors | Admin | Edit DEFRA factors when annual update is published |
| UC-15 | View MRR and revenue | Admin | Monitor business health via subscription data |
| UC-16 | Override user tier | Admin | Manually grant Business tier (e.g., for a deal) |
| UC-17 | Export user data | Admin | Download CSV of all user data (GDPR SAR support) |
| UC-18 | View OCR errors | Admin | See which bills failed processing and why |

---

## 9. Feature List

### MVP Features (Weeks 1–6)
- [x] Email/password sign up and login
- [x] Email verification on sign up
- [x] PDF file upload (drag & drop + file picker)
- [x] OCR extraction via Mindee API (electricity, gas, water, fuel bills)
- [x] Calculation engine with configurable DEFRA emission factors
- [x] Results display (usage, cost, CO2, equivalent metaphor)
- [x] Dashboard with summary cards and monthly CO2 bar chart
- [x] Upload history table with pagination
- [x] PDF report generation (react-pdf)
- [x] Stripe subscription integration (£29 and £99 tiers)
- [x] Free tier limit enforcement (e.g., 3 uploads/month)
- [x] Stripe Customer Portal (user manages their own billing)
- [x] Stripe webhook handler (subscription created/updated/deleted)
- [x] Admin panel: user management, subscriptions, emission factors
- [x] UK GDPR: Privacy Policy + Terms of Service pages
- [x] UK GDPR: Cookie consent banner (PECR compliant)
- [x] Responsive design (mobile + desktop)
- [x] Error handling and loading states throughout
- [x] Email notifications: welcome, password reset, subscription confirmation

### Post-MVP Features (Weeks 7–12+)
- [ ] Multi-user accounts (invite team members to same company account)
- [ ] Scope 1 / 2 / 3 emissions breakdown (GHG Protocol)
- [ ] SECR annual report template
- [ ] CSV bulk upload (upload multiple bills at once)
- [ ] Integrations: Xero, QuickBooks (pull invoices automatically)
- [ ] Benchmark comparison (compare CO2 vs industry average)
- [ ] Carbon reduction recommendations (AI-generated tips)
- [ ] Custom branding on PDF reports (add company logo)
- [ ] White-label option (resell to other agencies)
- [ ] API access tier (developers can push data programmatically)
- [ ] Carbon offsetting marketplace integration
- [ ] Net Zero pathway tracker (set targets, track progress)

---

## 10. Subscription Tiers

> Note: Exact tier features are TBD with the client. The following is a recommended structure
> based on typical SaaS carbon tracking tools in the UK market.

| Feature | Free | Starter (£29/mo) | Business (£99/mo) |
|---|---|---|---|
| Bill uploads per month | 3 | Unlimited | Unlimited |
| Bill types | Electricity only | All types | All types |
| Dashboard access | Basic | Full | Full |
| PDF report generation | No | Yes | Yes (branded) |
| Report history | No | 12 months | Unlimited |
| Data export (CSV) | No | No | Yes |
| Multi-user seats | 1 | 1 | Up to 5 |
| Email support | No | Yes | Priority |
| SECR report template | No | No | Yes |
| API access | No | No | No (post-MVP) |

**VAT Note:** UK B2B SaaS is subject to 20% VAT. Displayed prices should be shown ex-VAT
with VAT added at checkout. Stripe Tax can automate this collection and remittance.

---

## 11. UK-Specific Challenges

This section covers every known challenge for launching this product in the UK market.

### 11.1 Legal & Regulatory

**UK GDPR (Data Protection Act 2018)**
- The platform processes personal data of UK individuals (names, emails, company data).
- Client must register with the ICO (Information Commissioner's Office) — ~£52–£2,900/year fee.
- A Privacy Policy and Terms of Service must be live at launch.
- Data Processing Agreement (DPA) needed with all third-party processors (Supabase, Stripe,
  Mindee, Resend).
- Users must be able to: access their data, delete their data, export their data (Right to
  Erasure, Subject Access Requests). Build these flows into the settings page.
- Data retention policy must be defined (e.g., "We retain uploaded documents for 12 months").

**PECR (Privacy and Electronic Communications Regulations)**
- UK equivalent of the cookie law (separate from UK GDPR).
- Requires explicit consent for non-essential cookies (analytics, marketing).
- A cookie consent banner must be implemented before any tracking scripts load.
- Use a consent management platform like CookieYes or build a lightweight custom banner.

**ICO Registration**
- The business owner (client) must register as a data controller with the ICO.
- Annual fee based on company size (most SMBs: £52–£100/year).
- Must be done before go-live.

### 11.2 Financial & Payments

**VAT Complexity**
- UK SaaS subscriptions are subject to 20% VAT.
- If selling B2B, reverse charge applies when selling to VAT-registered EU businesses
  (post-Brexit rules).
- Stripe Tax can automate VAT collection and remittance — strongly recommended.
- Pricing pages must clearly state whether prices are inc. or ex. VAT (legal requirement).

**Stripe UK Entity**
- Stripe is fully operational in the UK (GBP supported natively).
- Stripe Checkout handles Strong Customer Authentication (SCA) — mandatory for UK/EU
  card payments since September 2021 (PSD2 / FCA requirement).
- Without SCA support, card payments will be declined. Stripe handles this automatically.

**Making Tax Digital (MTD)**
- Not directly relevant to this app, but some SMB clients may want invoice data to feed
  into MTD-compliant accounting software (Xero, QuickBooks). Worth noting as a post-MVP
  integration opportunity.

### 11.3 Carbon Data & Calculations

**DEFRA Emission Factors Change Annually**
- The UK Department for Environment, Food & Rural Affairs (DEFRA) publishes updated
  emission factors every year (usually June/July).
- Hardcoding factors (like 0.23319) will produce inaccurate results within 12 months.
- **Solution:** Store factors in the `emission_factors` database table with valid_from/valid_to
  dates. Admin can update them annually via the admin panel.
- Apply the correct factor based on the bill date, not today's date.

**UK Grid Electricity Factors (2024 DEFRA values)**
- Electricity: 0.20705 kgCO2e/kWh (grid average, changes year on year as renewables grow)
- Natural Gas: 0.18254 kgCO2e/kWh
- Water supply: 0.149 kgCO2e/m³
- Diesel: 2.51098 kgCO2e/litre
- Petrol: 2.31392 kgCO2e/litre

**OCR Accuracy on UK Utility Bills**
- UK energy suppliers (British Gas, E.ON, EDF, Octopus, OVO, SSE, Bulb) all have different
  bill layouts and formats.
- OCR APIs may not extract correctly from every supplier's PDF format.
- **Solution:** Build a manual override UI — if OCR fails or extracts wrong values, user can
  manually enter kWh and cost before hitting "Calculate".
- Log all OCR confidence scores; flag low-confidence extractions for review.
- Consider testing with real bills from the top 10 UK energy suppliers before launch.

**Unit Inconsistencies in UK Gas Bills**
- Gas can be billed in kWh or cubic metres (m³) depending on supplier.
- Some older meters still show imperial (cubic feet).
- The conversion: 1 m³ ≈ 11.1 kWh (varies by calorific value and meter type).
- **Solution:** OCR should detect the unit; if unit is m³, convert to kWh first before
  applying the emission factor. Display the conversion step transparently in the UI.

**Scope Classification**
- UK businesses increasingly need to separate Scope 1 (direct: gas, fuel) vs Scope 2
  (indirect: electricity) vs Scope 3 (upstream/downstream) emissions.
- MVP can show one total; post-MVP should break down by scope for SECR compliance.

### 11.4 Technical Challenges

**Vercel Serverless Function Limits**
- Vercel free plan: 10-second function timeout. Pro plan: 60 seconds.
- OCR processing a PDF can take 5–15 seconds depending on file size and API response.
- A large or complex PDF may timeout on the free Vercel plan.
- **Solution:** Use Vercel Pro, or implement background processing — upload the file, return
  immediately, poll for results (or use Supabase Realtime to push status updates).

**File Upload Security**
- PDFs can contain malicious scripts (PDF injection attacks).
- **Solution:** Validate file type server-side (not just client-side), check MIME type,
  limit file size (e.g., 10MB max), store in a private Supabase bucket (not public),
  never execute or render PDFs server-side without sandboxing.

**Supabase Storage CDN & UK Data Residency**
- Supabase stores data in AWS regions. The default region may be US East (us-east-1).
- For UK GDPR compliance, data should ideally be stored in the UK or EU (EEA).
- **Solution:** Create Supabase project in eu-west-2 (London) or eu-central-1 (Frankfurt)
  region during setup. This cannot be changed after project creation.

**Mindee API Latency & Rate Limits**
- Mindee free tier: 500 pages/month. Paid from ~$20/month.
- API response time: typically 2–8 seconds per document.
- **Solution:** Show a loading state with progress feedback; implement retry logic for
  transient failures; consider Eden AI as fallback if Mindee fails.

**PDF Report Generation at Scale**
- react-pdf runs server-side but can be slow for complex reports with charts.
- **Solution:** For MVP, generate simple text-based reports with tables (fast). Post-MVP
  can add charts and branded covers using Puppeteer (headless Chrome).

### 11.5 Business & Market Challenges

**Carbon Literacy of Target Users**
- Many SMB owners are unfamiliar with kgCO2e, emission factors, or Scope 1/2/3.
- **Solution:** Use plain English labels everywhere. Show equivalences: "104 kg CO2 =
  driving 415 miles in an average UK car". Add tooltips explaining technical terms.

**Low Trust in AI/OCR Extraction**
- SMB users may not trust that OCR extracted the right numbers from their bill.
- **Solution:** Always show the extracted values before finalising the calculation.
  Let users edit extracted values. Show a thumbnail of the uploaded bill.

**Competition**
- Established UK players: Greenly, Sweep, Normative, Plan A, Cervest.
- However, most are enterprise-focused (£500+/month). The £29–£99/month SMB market
  is underserved — this is the differentiation angle.

**Seasonal Usage Patterns**
- UK businesses have highly seasonal energy patterns (more gas in winter).
- Dashboard and reports should handle incomplete month data gracefully and not show
  misleading annual projections.

---

## 12. Trade-offs & Decisions

| Decision | Chosen | Alternative | Why |
|---|---|---|---|
| Backend | Next.js API Routes | Separate Node.js/Express | Simpler infra, no CORS, Vercel-native, same codebase |
| Database | Supabase | Raw PostgreSQL on Railway | Supabase adds auth, storage, RLS, real-time for free |
| Auth | Supabase Auth | NextAuth.js | Less code, email verification built-in, integrates with RLS |
| OCR | Mindee | Eden AI, AWS Textract | Pre-trained utility bill models, better accuracy |
| Payments | Stripe | Paddle | Stripe is more developer-friendly; Paddle handles VAT automatically (consider switching) |
| PDF Reports | react-pdf | Puppeteer | react-pdf is lighter; Puppeteer needs a full browser runtime (expensive on serverless) |
| Email | Resend | SendGrid, AWS SES | Modern API, generous free tier, great deliverability |
| Deployment | Vercel | Railway, Render, Fly.io | Native Next.js platform, best performance, zero config |
| Emission Factors | Database-stored (admin editable) | Hardcoded in codebase | DEFRA updates annually; must be updatable without a code deploy |
| Stripe vs Paddle for VAT | Stripe + Stripe Tax | Paddle (Merchant of Record) | Paddle would handle all VAT automatically — worth reconsidering before launch |

---

## 13. Delivery Milestones

### Week 1–2: Foundation
- Project setup (Next.js, Supabase, Tailwind, shadcn/ui)
- Database schema + RLS policies
- Authentication (sign up, login, email verification, reset password)
- Basic dashboard layout and navigation
- Supabase Storage bucket setup (private, London region)

### Week 3–4: Core Feature
- PDF upload page with drag & drop
- Mindee OCR integration + data extraction
- Calculation engine (all 4 fuel types)
- Results display with edit/confirm step
- Calculations history page

### Week 5: Dashboard & Reports
- Dashboard summary cards + Recharts CO2 bar chart
- PDF report generation (react-pdf)
- Report history page

### Week 6: Payments & Tier Logic
- Stripe subscription setup (£29 and £99 products)
- Stripe Checkout + Customer Portal
- Stripe webhook handler
- Free tier limit enforcement
- Billing page

### Week 7: Admin Panel
- Admin dashboard (stats)
- User management (list, view, suspend)
- Emission factors management (CRUD)
- Subscription overview

### Week 8: Polish & Launch Prep
- Cookie consent banner (PECR)
- Privacy Policy + Terms of Service pages
- Landing/marketing page
- End-to-end testing (upload → calculate → report → billing)
- Error handling audit
- Performance review
- Deployment to Vercel production
- GitHub repository + README + documentation

---

## 14. Open Questions for Client

The following must be resolved before or during development to avoid rework:

1. **Subscription tier features:** What exactly is the difference between £29 and £99?
   How many uploads per month on each tier? Any difference in report types?

2. **Compliance target:** Is the platform targeting SECR compliance, GHG Protocol,
   or just general carbon awareness? This affects the report format significantly.

3. **Multi-user:** Should a £99 Business account support multiple team members logging
   in under the same company? How many seats?

4. **Branding:** What is the product name, logo, and brand colours? (Needed for PDF
   reports and landing page)

5. **VAT handling:** Are customers UK businesses (B2B)? If so, are prices shown inc.
   or ex. VAT? Does the client want to use Stripe Tax for automatic VAT collection?

6. **ICO registration:** Has the client registered as a data controller with the ICO?
   If not, this must be done before launch.

7. **OCR API keys:** Will the client provide Mindee or Eden AI API keys, or should
   the developer set up accounts on the client's behalf?

8. **Data retention:** How long should uploaded bills be stored? (e.g., 12 months,
   then auto-deleted?) This must be stated in the Privacy Policy.

9. **Free tier strategy:** Is the free tier intended as a permanent offer or a
   time-limited trial (e.g., "14-day free trial of Business plan")?

10. **Report branding:** Should the generated PDF reports show the end-user's company
    logo, or the platform's branding, or both?

---

*Document prepared by the development team. Last updated: March 2026.*
*This document should be treated as confidential and shared only with authorised project stakeholders.*
