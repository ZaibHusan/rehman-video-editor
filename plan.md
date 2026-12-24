# H Rehman — Video Editor Portfolio, CMS & Finance Dashboard Plan

> **Status:** Design & Architecture Planning Phase (No code written yet — `client assets/`, `frontend/`, `backend/`, and `dashboord/` left untouched.)
> **Core Philosophy:** Simple, ultra-clear, zero-clutter user experience ("deliver complex ideas in simple words") with a premium 3D visual feel, inspired primarily by **Wajid Portfolio** (`wajid-portfolio.vercel.app`) combined with the floating glass navbar & hero background video aesthetic of **Musa Editz** (`musaeditz.com`), customized 100% to **H Rehman's** brand identity.

---

## 1. Client Profile & Verified Assets Audit

All files inside [`client assets/`](file:///e:/Clients%20projects/rehman-video-editor/client%20assets) and Rehman's live Linktree were inspected:

| Item | Verified Details | Source |
| :--- | :--- | :--- |
| **Brand / Editor Name** | **H Rehman** (Rehman) — Professional Short-Form Video Editor | CV PDF & Linktree |
| **Location** | Kohat, Khyber Pakhtunkhwa, Pakistan (serving local & international clients) | CV PDF |
| **Experience** | CV & showreel state `2 years`; brief states `3+ years` *(confirm default; editable in Admin)* | CV PDF / Showreel / Brief |
| **Core Specialties** | Reels, TikToks, YouTube Shorts, Talking-Head & Podcast Clips, Real Estate Editing, Viral Reels, Animated Captions, Motion Graphics, B-Roll, Sound Design | CV PDF & Showreels |
| **Software Tools** | CapCut PC (Advanced), Alight Motion (Advanced) *(editable in Admin)* | CV PDF |
| **Email** | `rhaji0965@gmail.com` | CV PDF |
| **WhatsApp / Phone** | Linktree WhatsApp: `0331-5680061` (`+92 331 5680061`) · CV Phone: `0314-1460306` *(confirm primary)* | Linktree & CV PDF |
| **Instagram** | `https://www.instagram.com/hrehman_video_editor/` | Linktree & txt |
| **TikTok** | `https://www.tiktok.com/@video_editor338` | Linktree & CV PDF |
| **WhatsApp Channel** | `https://whatsapp.com/channel/0029Vb6IZD1IyPtXceJt2i0N` | Linktree |
| **Linktree** | `https://linktr.ee/hRehman1` | txt file |
| **Google Drive Portfolio** | `https://drive.google.com/drive/folders/1AOQMhfyB9Mn37KsHgo85Vukw7vOuSAWw` | Embedded link in CV PDF |
| **Provided Videos (2)** | `lv_0_20260818070337.mp4` (1920×1080, 36.4s — *"Hello, I'm REHMAN / VIRAL REELS"*)<br>`lv_0_20261217192148.mp4` (1920×1080, 27.0s — *"Still looking for video editor? / REAL ESTATE / TALKING HEAD"*) | `client assets/` |
| **Provided Images (2)** | `Rehman logo.webp` (blue illustrated portrait badge) · `Rehman.webp` (clean studio portrait with white cutout outline) | `client assets/` |
| **Provided Fonts (2)** | `Coolvetica Rg.otf` (bold display) · `Europa Grotesk SH DemBol.ttf` (geometric UI/headings) | `client assets/` |
| **Audio Note Analyzed** | `WhatsApp Ptt 2026-12-20 at 5.43.08 PM.ogg` — Requests video-editor-style **highlighted accent word effect** (white main text + colored highlighted word with subtle white edge/corner highlight & neon glow, matching `Secondary branded color special in hero section.jpeg`). | Voice note + JPEG |

> **Missing Assets Strategy:** Because the provided videos are 16:9 landscape showreels and no individual 9:16 client reels or client video testimonials are in `client assets/` yet, we will build every section using clean placeholder vertical videos / thumbnails (and/or cropped previews) that can be replaced in seconds via the Admin Dashboard once Rehman provides the final clips.

---

## 2. Visual Design System & Brand Identity

### 2.1 Color Palette (Rehman's Brand Colors — Fixed Theme, No Light/Dark Toggle)
Derived directly from `Rehman branded color.jpeg` and `Secondary branded color special in hero section.jpeg`:

- **Primary Deep Canvas (`--bg-primary`):** `#081426` (Midnight Navy — main dark background & premium sections)
- **Elevated Card Surface (`--bg-surface`):** `#142A44` (Deep Royal Navy — cards, modals, glass containers)
- **Primary Brand Accent (`--brand-blue`):** `#4A74A7` (Brand Steel/Royal Blue — borders, pills, accents)
- **Light Ice Highlight (`--brand-ice`):** `#BDD0F0` (Soft Periwinkle/Ice Blue — subtle text accents, glows, hover rings)
- **Hero Special Highlight Accent (`--hero-glow-accent`):** Vibrant glowing red/crimson (`#FF2A2A` → `#DC143C`) or electric accent highlight specifically for the hero **3D bevel + corner white edge + outer glow** headline word effect (per Rehman's voice note & `Secondary branded color special in hero section.jpeg`).
- **WhatsApp Action Green (`--wa-green`):** `#25D366` (for instant recognition on WhatsApp CTAs & floating chat bot)
- **Text Hierarchy:** Pure Crisp White `#FFFFFF` (headings), Soft Cool White `#E2E8F0` (body), Muted Slate `#94A3B8` (eyebrows/captions).

### 2.2 Typography
- **Display Headings:** `Coolvetica` (`Coolvetica Rg.otf`) for punchy, memorable headlines
- **Subheadings / Section Labels / UI Badges:** `Europa Grotesk` (`Europa Grotesk SH DemBol.ttf`)
- **Readable Body Copy & Forms:** `Inter` / `Plus Jakarta Sans`

### 2.3 Signature 3D & Glassmorphism Language
- **Glassmorphism:** `backdrop-filter: blur(24px) saturate(180%)` with subtle `1px solid rgba(189, 208, 240, 0.16)` borders (inspired by `musaeditz.com`).
- **3D Depth & Motion:** Interactive mouse-tracking 3D perspective tilt (`perspective(900px) rotateX/Y`) on phone mockups, portfolio cards, and About video card; fanned 3D phone stack in Hero; subtle ambient radial glows; smooth scroll reveals.
- **Rehman's Video-Editor Glowing Text Effect (Voice Note Requirement):** Main headlines in crisp white, with key emphasis words styled using rich gradient fill + crisp subtle white top/corner edge bevel + outer neon bloom (`drop-shadow` / layered `text-shadow`).

---

## 3. Single-Page Website Structure (Section-by-Section Blueprint)

The public site is a **single-page scrolling experience** with smooth anchor navigation and active scroll-spy.

### Section 0: Floating Glass Navbar (`musaeditz.com` style + `wajid-portfolio` CTA + Top-Light Active Indicator)
- **Desktop Layout:**
  - Floating fixed pill/bar (`backdrop-filter: blur(24px) saturate(180%)`, translucent `#081426/65` glass, NO light/dark toggle).
  - **Left:** Rehman circular brand emblem (`Rehman logo.webp`) + stylish `H REHMAN` wordmark.
  - **Center:** Single-page section links — `Home`, `About`, `Work`, `Viral Hits`, `Reviews`, `Process`, `For Agencies`, `Build a Plan`, `Contact`.
  - **Active Link Effect (Zaib's Signature):** Real-time scroll-spy illuminates the active nav item with a **glowing overhead top-light bar / spotlight beam** above the active link.
  - **Right:** High-contrast pill CTA button **`Start a Project`** (smooth scrolls to `#plan`).
- **Mobile Layout (`<= 992px`):**
  - Compact floating glass top pill bar: Logo on left, compact `Start a Project` pill + animated 3-bar hamburger button (`≡` → `×`) on right.
  - Clicking the hamburger drops down a separate **floating frosted-glass popup card** `12px` below the navbar (matching `musaeditz.com`), listing all section links with active highlight state.

---

### Section 1: Hero Section (`#home` — Hybrid of Wajid + MusaEditz + Custom Animated Rehman)
- **Background Layer (from MusaEditz):**
  - Full-bleed looping background showreel video (`lv_0_20260818070337.mp4` or `lv_0_20261217192148.mp4`) masked by a directional dark navy gradient scrim so text stays 100% crisp.
  - **Slow-Network Protection:** Instant static poster image + dark navy radial gradient fallback; video loads gracefully (`preload="metadata"` / `prefers-reduced-data` safe) so slow internet never shows a broken or blank hero.
- **Left Column (from Wajid):**
  - **Audience Switcher Pill:** `I'm a Brand` | `I'm an Agency` — cleanly switches headline, subcopy, and secondary CTA without overwhelming the user.
  - **Main Headline:** e.g., *"Short-Form Videos That **Stop The Scroll** & Fill Your Calendar."* (featuring Rehman's signature glowing bevel highlight on key words).
  - **Concise Subtext:** Reels, TikToks & Shorts for real estate, clinics, restaurants, talking-head creators & DTC brands — hooks, captions, motion graphics & sound design.
  - **Two Clear CTAs:** Primary **`See the Work ↓`** (`#work`) + Secondary glass button **`Build Your Monthly Plan`** (`#plan`).
  - **3 Quick Trust Facts Strip:**
    1. `3+ Years` (or `2+ Years`) — Short-form editing & motion design
    2. `9:16` — Native vertical, cut for Reels, TikTok & Shorts
    3. `Fast Review` — Frame-accurate revisions on every video
- **Right Column (3D Showcase + Unique Interactive Rehman Character):**
  - **Top Interactive Element (User's Unique Idea):** Animated smiling Rehman character cutout (based on `Rehman.webp` / reference animation you'll share) positioned cleanly above the phones — as his hand gestures sequentially, his core services pop in cleanly one by one:
    - *Gesture 1 →* Viral Reels & Hooks
    - *Gesture 2 →* Motion Graphics & Captions
    - *Gesture 3 →* Talking-Head & Real Estate Edits
  - **Centerpiece (Exact Wajid 3D 3-Phone Stack):** Three overlapping `9:19.5` bezel smartphones (left tilted `-8deg`, center upright & prominent, right tilted `+8deg`) playing looping vertical reel previews with interactive mouse parallax tilt, scroll fan-out motion, and click-to-open Reels player.
  - **Mobile Adaptation:** Stacks cleanly with responsive scaled 3-phone fan + character animation without horizontal overflow.

---

### Section 2: Infinite Marquee Ticker & "Brands I've Worked With"
1. **High-Contrast Ticker Strip:** Full-width dark band smoothly scrolling editing pillars separated by glowing accent dots:
   `Hooks in the First 3 Seconds • Captions for Sound-Off • Motion Graphics • Real Estate Reels • Talking-Head Edits • Sound Design • Retention Pacing • White-Label for Agencies`
2. **Brands / Clients Logo Marquee:** Eyebrow `BRANDS & CREATORS I'VE WORKED WITH` with seamless infinite horizontal scrolling circular/glass logo medallions, edge fade masks, and smooth hover lift (pauses on hover; managed via Admin).

---

### Section 3: About Section (`#about`) + Intro Video Modal
- **Container:** Elevated dark glass/navy rounded card (`32px` radius) with subtle animated accent ring motif.
- **Left Column:** `9:14` vertical 3D-tilt portrait video card featuring Rehman (`Rehman.webp` / intro thumbnail), name badge, and a glowing pulsing circular **`▶ Watch My Intro`** play button.
  - **Click Action → Intro Video Modal:** Exact Wajid split modal — phone-framed video player with full controls on the left, `Intro` badge + `"Hi, I'm Rehman"` + short summary on the right, and top-right `×` close button.
- **Right Column:**
  - Eyebrow `ABOUT` + Heading **`Hi, I'm Rehman.`**
  - Short, simple, trust-building bio (Pakistani short-form editor working with local & international brands and Fiverr/agency clients; sharp hooks, clean motion graphics, fast turnaround).
  - CTA button: **`See My Work ↓`**
  - **4 Animated Count-Up Stat Cards:** e.g., `3+` Years of Experience · `500+` Videos Edited · `50+` Clients Worked With · `10M+` Total Views Generated *(all editable from Admin)*.

---

### Section 4: Selected Work / Portfolio (`#work`) + Full-Screen Vertical Reels Player
- **Header:** Eyebrow `SELECTED WORK` · Heading **`Every Niche Gets Its Own Hook.`** · Subtitle *"Swipe through by niche. Tap any reel to see how it's built, beat by beat."*
- **Niche Filter Bar:** Pill tabs with live counts (managed from Admin):
  - `All` · `Real Estate` · `Talking Head` · `Automotive` · `Dental Clinics` · `DTC & E-Commerce` · `Restaurants`
- **Horizontal 3D Reel Carousel:**
  - Shows **4 vertical phone cards per view** on desktop (**2 per view** on mobile) with drag/swipe & snap scrolling.
  - Each card features a `9:19.5` phone preview (Rehman badge, progress bar, video preview, subtle 3D tilt on hover), category pill, `Play →` indicator, and project title.
  - **Bottom Controls:** Circular `←` / `→` arrows, animated expanding dot indicators, and live range tracker (e.g., `1–4 of 16`).
- **Full-Screen Instagram/TikTok-Style Reels Player Modal (Exact Wajid UX):**
  - Clicking any portfolio reel opens a dark full-screen vertical snap-scrolling player (`scroll-snap-type: y mandatory`) across all reels in the active category.
  - **Desktop Controls:** Floating translucent glass buttons — Top-right `×` Close & Sound/Mute toggle; Middle-right `↑` Previous & `↓` Next arrows (plus keyboard arrow & mouse wheel support).
  - **Mobile Controls:** Native vertical finger swipe up/down.
  - **Overlay Info:** Top-left Rehman avatar & handle; bottom-left niche tag, reel title, live playback bar, and a green **`Want a reel like this?`** button opening WhatsApp prefilled with that exact reel's name!

---

### Section 5: Viral Results & Social Proof Showcase (`#viral` — New Power Section)
- **Purpose:** Directly prove ROI by showcasing real client videos edited by Rehman that went viral (hundreds of thousands / millions of views) alongside Rehman's own Instagram (`@hrehman_video_editor`) & TikTok (`@video_editor338`) highlights.
- **Card Design:**
  - Video preview thumbnail / looping clip + Platform icon (`Instagram` / `TikTok`).
  - Glowing **Real-Time Milestone Badge** (e.g., `1.4M Views`, `850K Views`, `50K+ Shares`).
  - Client name / niche + one-line result note.
  - **Direct Platform Action Buttons:** **`Watch Live on Instagram / TikTok ↗`** (opens the real post so visitors can verify & share directly on the platform in real time) + **`Share Link`** copy button.
- Fully editable from the Admin Dashboard (add link, video, platform, view count).

---

### Section 6: Client Testimonials (`#testimonials`) + Video Modal
- **Header:** Eyebrow `CLIENT TESTIMONIALS` · Heading **`Hear It From The Clients.`**
- **Grid:** Clean 3–4 column card layout (`2` columns on mobile) displaying vertical `9:14` video testimonial cards with on-screen caption preview, glowing circular `▶` play button, client name, and role/business.
- **Click Action → Split Testimonial Video Modal:** Same crisp modal as the About intro (phone-framed video with native playback controls on left, client role tag + name + quote on right, top-right `×` close button).

---

### Section 7: 6-Step Process (`#process`)
- **Header:** Eyebrow `HOW WE WORK` · Heading **`From Brief to Posted in Six Steps.`** · Subtext *"You stay in control at every step, and every edit gets reviewed before it goes out."*
- **Desktop Interactive Sticky Layout (stacks cleanly on mobile):**
  - **Left Column:** 6 clickable/scroll-synced step bars:
    1. `01` **Brief**
    2. `02` **Hooks & Scripts**
    3. `03` **Footage**
    4. `04` **Edit**
    5. `05` **Review**
    6. `06` **Deliver**
  - **Right Column:** Dynamic card showing `Step X of 6`, clear simple explanation, `2×2` checkmark deliverables grid, and animated bottom progress bar (`16.7%` → `100%`).

---

### Section 8: White-Label for Agencies Banner (`#agencies`)
- **Full-Width Highlight Banner:** Bold contrasting brand container:
  - **Left:** Eyebrow `WHITE-LABEL FOR AGENCIES` · Heading **`Sell More Short-Form Without Hiring Editors.`** · Clear pitch + **`Plan White-Label Volume →`** CTA.
  - **Right:** 4 dark numbered benefit cards (`01` Zero branding anywhere · `02` Works inside your agency tools · `03` Reliable monthly multi-client capacity · `04` NDA on request).

---

### Section 9: Interactive Monthly Plan Builder & Industry Pricing (`#plan`)
- **Header:** Eyebrow `BUILD A PLAN` · Heading **`Shape Your Month, Then Send It.`** · Subtext *"Select your industry, move the slider, and pick what you need — see instant estimates and send straight to WhatsApp."*
- **Two-Column Builder Card:**
  - **Left Panel (Interactive Controls):**
    1. **Industry / Niche Selector** (pills — selecting an industry dynamically updates recommended package pricing & sample context, editable from Admin!).
    2. **Reels Per Month Slider** (`4` to `60`, step `2`, live glowing count badge).
    3. **Platforms Multi-Select** (`Instagram`, `TikTok`, `YouTube Shorts`, `Facebook`).
    4. **Monthly Budget Selector** (`Under $300`, `$300–$600`, `$600–$1,200`, `$1,200–$2,500`, `$2,500+`, `Not sure yet` — configurable in Admin).
    5. **Add-On Checkboxes:** `Hook writing & scripts`, `Motion graphics`, `Custom cover frames`, `Caption copy & hashtags`, `White-label delivery`, `Rush turnaround`.
  - **Right Panel (Live Estimate & Ready WhatsApp Message):**
    - **3 Live Summary Tiles:**
      - `Estimated Plan Price / Package` (updates live by industry, reel count & add-ons — can also show "Custom Quote" toggle)
      - `Files Delivered / Month`
      - `Estimated First Batch Turnaround`
    - **Inputs:** `Your Name`, `Brand or Agency`, and editable auto-generated **`Your Request`** WhatsApp message preview.
    - **Buttons:** Green **`Send on WhatsApp`** (opens `wa.me` with full encoded plan) + **`Copy Message`** button.

---

### Section 10: FAQ Accordion (`#faq`)
- **Header:** Eyebrow `QUESTIONS` · Heading **`Before You Ask.`**
- Clean single-column accordion (`+` rotates to `×`) with 6 clear, simple answers (footage/filming, turnaround speed, review & revision process, white-label agency work, supported platforms, typical niches & pricing). Fully editable in Admin.

---

### Section 11: Contact Section (`#contact`), Final CTA & Footer
- **Contact Two-Column Section:**
  - **Left:** Heading **`Let's Talk About Your Next Reels.`** + *"Send a quick inquiry and I'll reply personally."* + two direct action pills: **`WhatsApp Me`** and **`Book a 15-Minute Call`** (both direct to WhatsApp).
  - **Right (Quick Inquiry Card):** Fields for `Name`, `Email`, `Brand / Agency`, `You Are` (Brand / Agency), `Industry / Niche`, `Monthly Budget`, and `What do you need?`. Clicking **`Send Inquiry`** formats all entered details cleanly and opens **WhatsApp directly** (no admin order inbox needed), while logging an analytics click event.
- **Final Bold Scroll-Fill CTA Banner:**
  - Large kinetic scroll-reveal headline: **`Let's Make Your Next Reel The One That Travels.`**
  - Sub-line: `H Rehman · Short-Form Video Editor for Brands & Agencies`
  - Buttons: **`Start a Project →`** & **`Book a Call`**.
- **Footer:**
  - Rehman logo & brief tagline, quick anchor links, direct social icons (**Instagram**, **TikTok**, **WhatsApp**, **WhatsApp Channel**, **Linktree**, **Email**), and copyright line.

---

### Section 12: Persistent Floating Controls (Bottom-Right Overlay)
Stacked cleanly on desktop & mobile without blocking content:
1. **Top — Interactive Rehman WhatsApp Bot Widget:**
   - Pulsing green WhatsApp button.
   - Clicking opens a sleek mini **Rehman Chat Popup** featuring:
     - Header with Rehman's photo (`Rehman.webp`), name (`H Rehman`), and live green `Online · Typically replies fast` status.
     - Auto-incoming greeting bubble: *"Hi! 👋 I'm Rehman. How can I help you today? Tell me about the videos you want to edit."*
     - Message input box + **`Send on WhatsApp →`** button — whatever the visitor types opens WhatsApp directly (`wa.me`) prefilled with their exact message!
2. **Bottom — One-Click Scroll-to-Top Button (`↑`):**
   - Smoothly fades in after scrolling past the Hero; returns to the top in one smooth click.

---

## 4. Full-Stack System Architecture (`frontend/`, `backend/`, `dashboord/`)

```
rehman-video-editor/
├── client assets/     # Original client files (read-only source)
├── frontend/          # Public single-page 3D portfolio website
├── backend/           # REST API, Auth, CMS Database, Analytics & Debt Ledger
└── dashboord/         # Rehman's Private Admin Panel (Analytics + CMS + Finance/Debt)
```

### 4.1 `backend/` Capabilities
- **Authentication:** Secure JWT Admin Login for Rehman (`POST /api/auth/login`, password update).
- **Dynamic CMS API (`/api/content`, `/api/reels`, `/api/viral`, `/api/testimonials`, `/api/logos`, `/api/faqs`):**
  - Serves all website sections dynamically (with media upload support for images/videos or direct external video URLs).
  - Public `frontend` loads everything via fast cached endpoints with safe built-in defaults.
- **Website Analytics API (`/api/analytics`):**
  - Lightweight event tracker (`POST /api/analytics/track`) recording: page visits, unique sessions, section views, reel plays (by reel & niche), viral link clicks, Plan Builder submissions, and WhatsApp CTA clicks.
  - Dashboard summary endpoint (`GET /api/analytics/summary`) returning daily/weekly/monthly charts, top buttons, and top watched niches.
- **Finance & Client Debt Ledger API (`/api/finance`):**
  - Client & Project payment tracking built specifically so Rehman never loses track of unpaid invoices/dues:
    - Fields per record: `clientName`, `brandOrCompany`, `phoneOrWhatsApp`, `projectTitle`, `videoCount`, `currency` (`PKR` / `USD`), `totalAmount`, `paidAmount`, `remainingDebt` (auto-calculated), `status` (`Unpaid`, `Partial`, `Paid`), `projectDate`, `dueDate`, `notes`, and `paymentHistory[]` (date + partial payment amounts).
    - Monthly summary aggregation: **Earned This Month**, **Cash Collected**, **Total Unpaid Debt**, **Projects Completed**, and **Top Pending Debtors**.

### 4.2 `dashboord/` (Admin Panel — Strictly 3 Focused Modules, Zero Clutter)
> Per requirements: **No order inbox** in the admin panel (all client inquiries & orders go straight to WhatsApp). The admin panel exists strictly for **Analytics**, **Editing Every Part of the Website**, and **Rehman's Client Finance / Debt Tracker**.

1. **Analytics Overview:**
   - KPI Cards: Total Visitors, Visitors This Month, Total WhatsApp Clicks, Most Watched Niche/Reel.
   - Clean Charts: Daily traffic trend + Button click breakdown (`Start a Project`, `Plan Builder WhatsApp`, `Floating Chat Bot`, `Reel "Want one like this"`, `Viral Live Links`).
2. **Website Content Manager (Edit A–Z Without Code):**
   - **General & Branding:** Site title, hero headline/highlighted words, subcopy, experience stats, WhatsApp number, email, social links, WhatsApp Bot greeting.
   - **Hero & About Media:** Swap background video, poster image, intro video, animated service tags, and About bio/stats.
   - **Portfolio Reels Manager:** Add/edit/reorder/delete reels, assign niche categories, upload or paste video URLs, manage niche tabs.
   - **Viral Hits Manager:** Add/edit/delete viral client posts with video/thumbnail, view counts (`1.2M+`), platform (`Instagram`/`TikTok`), and live post URL.
   - **Testimonials, Brand Logos, 6 Process Steps, Agencies Banner & FAQs:** Simple CRUD forms.
   - **Plan Builder Pricing Rules:** Configure industries, base price per reel/tier, budget brackets, and add-on rates.
3. **Finance & Client Debt ("Udhaar / Pending Payments") Tracker:**
   - **Top Monthly Summary Bar:** `Earned This Month` · `Received` · `Pending / Unpaid Debt` (highlighted clearly) · `Projects This Month`.
   - **Pending Clients & Projects List:** Filter by `All`, `Unpaid`, `Partial`, `Paid`, or by Month / Client Name.
   - **Quick Actions:**
     - `+ Add Client Project / Bill`
     - `+ Record Payment` (supports partial payments and automatically updates remaining debt & status)
     - `Send Reminder on WhatsApp` (optional one-click polite payment reminder link to client's WhatsApp)
     - Expandable payment history log per project.

---

## 5. Open Clarifications Before Coding Starts

Before we begin building `frontend/`, `backend/`, and `dashboord/`, please confirm these 4 quick points:

1. **Primary WhatsApp Number:** Linktree uses **`0331-5680061`** while the CV lists **`0314-1460306`**. Which number should receive all website WhatsApp messages?
2. **Experience Years & Default Stats:** Should the site display **`3+ Years`** (from your brief) or **`2+ Years`** (from his CV/showreel) as the default? *(You/Rehman can also change it anytime in the Admin Panel.)*
3. **Reference Screenshots You Mentioned:** Please share the URL/screenshots from your previous project showing:
   - The **Rehman hand-gesture service animation** above the Hero phones
   - Your **navbar top-light active indicator**
   - Your **floating WhatsApp + Scroll-to-Top** layout
4. **Tech Stack Preference:** Confirm if you'd like:
   - **Frontend (`frontend/`):** Next.js (or Vite + React) + Tailwind CSS + Framer Motion
   - **Admin (`dashboord/`):** React + Vite + Tailwind CSS + Recharts (and confirm keeping folder name `dashboord`)
   - **Backend (`backend/`):** Node.js + Express + MongoDB (or SQLite/PostgreSQL for zero-config local + easy cloud deploy)
