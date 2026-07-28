# Care Business Website Template 🚀

An enterprise-grade, highly scalable, and white-labeled Next.js 14 template designed specifically for home care, domiciliary care, live-in care, and nursing agencies. 

## Features
- **Automated Care PDF Engines**: Automatically generate application forms, reference checks, and candidate offer letters directly in the browser with beautiful grid layouts.
- **Interactive Care Assessment Form**: A multi-step animated onboarding form for prospective care clients.
- **Glassmorphism Design System**: Premium, fully responsive UI built with Tailwind CSS, Framer Motion, and custom design tokens.
- **Centralized Brand Configuration**: Re-brand the entire website in 2 minutes.

---

## 🛠️ Getting Started: Instantiating a New Client Site

### 1. Re-branding the Website
To customize this template for a new client, you only need to edit one file:
**`lib/constants.ts`**

Open `lib/constants.ts` and update the `SITE` object:
```typescript
export const SITE = {
  name: "New Client Care Group",
  shortName: "New Client Care",
  tagline: "Empathetic, professional home care...",
  phone: "0800 123 4567",
  email: "info@newclientcare.co.uk",
  address: "123 Healthcare Road, London",
  companyNumber: "00000000",
  // ... update socials
}
```
*Note: This automatically updates headers, footers, PDF letterheads, SEO schema metadata, and contact forms!*

### 2. Updating Logos
Replace the placeholder logos in the `public/` directory with your client's actual brand assets. Keep the filenames exactly the same or update references in `app/layout.tsx` and `components/layout/SiteNav.tsx`:
- `public/care_logo.png` (Main Nav Logo)
- `public/care_logo_dark.png` (Dark Mode Logo)
- `public/care_business_group_logo.png` (PDF & Letterhead Logo)
- `public/manager_signature.png` (Digital Signature for Automated Letters)

### 3. Environment Variables
Copy the `.env.example` file to `.env` and `.env.local` and fill in your production API keys for the new client:
```bash
cp .env.example .env
```
Ensure you have active keys for:
- Supabase / PostgreSQL Database URI
- Resend (Email API)
- UploadThing / AWS S3
- Google Maps API (If enabled)

### 4. Running the Development Server
```bash
npm install
npm run dev
```

### 5. Deployment
Push your customized repository to GitHub. This template is optimized for zero-config deployments on **Vercel** or **AWS Amplify**.
