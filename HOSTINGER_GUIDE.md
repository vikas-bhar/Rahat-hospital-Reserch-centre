# 🚀 Hostinger Deployment & Production Guide for Raahat Hospital

This guide provides step-by-step instructions for deploying and hosting the **Raahat Hospital & Research Centre** web application on **Hostinger** (Premium Web Hosting, Business Web Hosting, Cloud Hosting, or VPS).

---

## 📋 Table of Contents
1. [Prerequisites & Build Command](#1-prerequisites--build-command)
2. [Step-by-Step Hostinger Deployment (hPanel)](#2-step-by-step-hostinger-deployment-hpanel)
3. [Client-Side Routing & `.htaccess` (Pre-Configured)](#3-client-side-routing--htaccess-pre-configured)
4. [Custom Domain & Free SSL Setup](#4-custom-domain--free-ssl-setup)
5. [Official Bank Payment Automation](#5-official-bank-payment-automation)
6. [WhatsApp Automated Confirmation Receipts](#6-whatsapp-automated-confirmation-receipts)
7. [Admin Panel Access & Roster Management](#7-admin-panel-access--roster-management)
8. [SEO & Social Sharing Verification](#8-seo--social-sharing-verification)

---

## 1. Hostinger Node.js Web App Deployment (Recommended for `rahaathospital.in`)

This repository includes a full-stack `server.ts` Express server that serves both the built frontend (`dist/`) and the SBIePay payment API (`/api/sbiepay/*`).

1. In **Hostinger hPanel → Websites → Manage → Node.js** (or Git Deployment):
   - **Node.js Version:** `20.x` or `22.x`
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
2. Add your Environment Variables in Hostinger hPanel:
   - `NODE_ENV=production`
   - `APP_URL=https://rahaathospital.in`
   - Plus your SBIePay variables (`SBIEPAY_MODE`, `SBIEPAY_MERCHANT_ID`, `SBIEPAY_ENCRYPTION_KEY`) once received from SBI.
3. Click **Deploy / Rebuild** so Hostinger runs `npm install`, `npm run build`, and starts `server.ts`.

---

## 2. Static Build Alternative (Frontend Only)

If using static PHP/Apache hosting instead of Hostinger Node.js (`npm run build` outputs `dist/`), note that `/api/sbiepay/*` server routes require the Node.js `server.ts` runtime or an external serverless host.

### Method A: Hostinger File Manager (Recommended & Fastest)
1. Run `npm run build` locally on your system.
2. Log in to your **Hostinger Account** -> Go to **hPanel** (`https://hpanel.hostinger.com`).
3. Click **Websites** -> Select your domain (e.g., `raahathospital.com` or your chosen domain) -> Click **Dashboard** -> Open **File Manager**.
4. Navigate to the `public_html/` root folder.
5. If there is a default `default.php` file, delete it.
6. Zip the contents of your local `dist/` folder (or upload them directly):
   - Select and upload all files inside `dist/` (including `index.html`, `assets/`, `team-gallery/`, `.htaccess`, `robots.txt`, `sitemap.xml`, etc.).
   - Make sure files are directly inside `public_html/` (e.g., `public_html/index.html`), **not** nested in `public_html/dist/`.
7. Once uploaded, visit your domain in any browser!

### Method B: Hostinger Git Automated Deployment
1. Push this repository to your GitHub/GitLab account.
2. In Hostinger **hPanel** -> Search for **Git**.
3. Link your repository URL and choose the `main` branch.
4. Set install directory to `/public_html`.
5. Hostinger will automatically pull updates upon every push.

---

## 3. Client-Side Routing & `.htaccess` (Pre-Configured)

Because this is a Single Page Application (SPA), the project includes a production-grade Apache `.htaccess` file inside `public/.htaccess` that Vite automatically copies into `dist/.htaccess`.

It includes:
- **Force HTTPS Redirection**: Automatically upgrades all HTTP visitors to secure HTTPS.
- **SPA Fallback Rule**: Prevents 404 errors when visitors refresh direct links or bookmarks.
- **High-Speed Gzip Compression**: Compresses HTML, JS, CSS, and SVG assets for lightning-fast loading speeds on mobile networks.
- **Security Headers**: Includes `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`.
- **MIME Types**: Configured for modern JavaScript modules (`.js`, `.mjs`), WebP images, and SVG icons.

---

## 4. Custom Domain & Free SSL Setup

1. In Hostinger **hPanel** -> Go to **SSL**.
2. Select your domain and click **Install SSL** (Hostinger provides free lifetime Let's Encrypt SSL certificates).
3. Toggle on **Enforce HTTPS**.
4. Test your domain: `https://yourdomain.com`

---

## 5. Official SBIePay Payment Integration

The booking system is prepared for **State Bank of India (SBIePay)** hosted checkout:
- **Supported Channels (Hosted on SBIePay)**:
  - UPI / QR, NetBanking, and RuPay / Visa / MasterCard Debit & Credit Cards.
- **Security & Double Verification**:
  - Uses server-side AES-CBC encryption (`/api/sbiepay/initiate`), encrypted callback handling (`/api/sbiepay/callback`), and server-side Double Verification (`/api/sbiepay/status`). No card numbers or CVV codes ever touch the hospital website or servers.
  - Marks verified bookings as **Confirmed** and **Paid (₹500)**.
- **Counter Payment Option**:
  - Patients can also choose "Pay at Hospital Counter" (and online checkout automatically offers this fallback until SBIePay production credentials are activated). Reception staff can record counter payments directly in the Admin Panel.

---

## 6. WhatsApp Automated Confirmation Receipts

Once an appointment is booked and payment verified:
1. **Patient WhatsApp Confirmation**:
   - The user can click **"Send Confirmation to Patient WhatsApp"**, opening WhatsApp with a complete official digital appointment receipt containing:
     - Booking Token ID (`#RHT-...`)
     - Patient Name, Age, and Gender
     - Consultant Doctor & Medical Specialty
     - Date of Visit & Time Slot
     - Payment Status & Bank UTR
     - Hospital Helpline Numbers (`+91 70024 30726`)
     - Google Maps Direct Hospital Directions Link
2. **Hospital Reception Desk WhatsApp**:
   - Instant dispatch to the hospital's central front desk number (`917002430726`) to alert staff in real-time.
3. **One-Click Receipt Copy**:
   - Copies the full plaintext receipt to the patient's clipboard for easy SMS or message forwarding.
4. **Admin Panel WhatsApp Trigger**:
   - Administrative staff can open any patient's WhatsApp directly from the dashboard to re-send or confirm bookings.

---

## 7. Admin Panel Access & Roster Management

Administrative access is available from the website footer link: **"Staff & Admin Login"**.

### Admin Authentication Setup:
- Create authorized staff accounts in **Firebase Console → Authentication → Users** (with the **Email/Password** provider enabled).
- Do not store or share default passwords in repository documentation.

### Key Capabilities in Admin Panel:
1. **Manage Appointments**:
   - Real-time list of all incoming online and counter OPD bookings.
   - Live search by patient name, phone number, doctor, or token.
   - Status filter: `All`, `Pending`, `Confirmed`, `Cancelled`.
   - Payment filter: `All Payments`, `💳 Paid Online`, `🟡 Pay at Counter`.
   - **Mark Paid**: One-click confirmation of counter fee payment with automated counter UTR generation.
   - **Print**: Generates a printable official OPD Consultation Token Slip.
   - **Export to CSV**: Downloads the full patient registry with one click.
2. **Gallery Desk**:
   - Upload new hospital facility, team, or staff photos with drag-and-drop or direct URLs.
3. **Notice Bulletin**:
   - Post instant announcements and OPD clinic schedules to the public notices board.
4. **Doctor Roster**:
   - Add new doctors, update daily OPD slot limits (e.g. 10 or 20 slots), and adjust consulting timings.

---

## 8. SEO & Social Sharing Verification

The app includes comprehensive Search Engine Optimization:
- **Title**: `Raahat Hospital | Multi-Specialty Hospital & Research Centre, Nagaon, Assam`
- **Description**: Geographically targeted for Nagaon, Assam, and surrounding districts (Morigaon, Hojai, Tezpur, Kaliabor, Haibargaon, Shillongoni).
- **Rich Meta Keywords**: Hospital in Nagaon, ICU, Urology, Neurology, Orthopedics, Dr Nazrul Islam, 24/7 Emergency, Ambulance Assam, OPD Booking.
- **Geo-Tags**: Coordinates `26.3533, 92.6841` for Google Maps and local search indexing.
- **Social Cards**: Full OpenGraph and Twitter card previews with dedicated banner images.
- **Schema.org Structured Data**: Embedded JSON-LD for `Hospital`, `MedicalOrganization`, `EmergencyService`, and `Physician` profiles for rich Google search snippets.
- **Robots.txt & Sitemap.xml**: Located in `public/` and ready for Google Search Console submission.
