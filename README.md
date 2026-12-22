# Full-Stack Dynamic Website & Admin Panel

A production-ready, fully dynamic, database-driven website built in a **single Next.js App Router project** with TypeScript, Tailwind CSS v4, MongoDB + Mongoose, integrated Admin Panel, dynamic section-based Page Builder, Media Library, SEO management, and real-time analytics.

## Tech Stack

- **Framework:** Next.js (App Router, Server Components, Route Handlers, `proxy.ts`)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + dynamic CSS theme variables from MongoDB
- **Database & ODM:** MongoDB + Mongoose (cached connection across hot reloads)
- **Forms & Validation:** React Hook Form + Zod
- **Animations:** Motion (`motion/react`)
- **Icons:** Lucide React
- **Charts:** Recharts (real MongoDB aggregations)
- **Auth & Security:** `bcryptjs` password hashing, signed HTTP-only JWT cookies (`jose`), RBAC (`super_admin`, `admin`, `editor`, `viewer`), rate limiting, same-origin CSRF check, CSV formula-injection guard, server-side HTML sanitization allowlist

## Architecture

```text
src/
  app/
    (website)/           # Public site: Home, About, Contact, Products, Services, Blog, /[slug]
    admin/
      login/             # Admin Login
      (protected)/       # Sidebar/topbar shell + Dashboard, Pages, Banners, Products,
                         # Categories, Services, Blogs, Testimonials, Enquiries, Media, Users, Settings
    api/                 # REST Route Handlers (auth, dashboard, CRUD, media upload, CSV export, health, pageview)
  components/
    website/             # Header, Footer, HeroCarousel, SectionRenderer, EnquiryForm, CatalogFilterBar
    admin/               # Shell, Sidebar, Topbar, SectionBuilder, RichTextEditor, MediaPicker, managers/
    common/              # EmptyState, ErrorState, LoadingSkeleton, SafeHtml, MotionPrimitives
    ui/                  # Button, Input, Textarea, Select, Switch, Card, Badge
  lib/                   # mongodb.ts, auth.ts, csrf.ts, rate-limit.ts, sanitize.ts, storage.ts, validations/, utils/
  models/                # 14 Mongoose models (Admin, User, Page, Banner, Product, Category, Service, Blog,
                         # Testimonial, Enquiry, Media, WebsiteSettings, ActivityLog, PageView)
  services/              # Server-side MongoDB fetchers (published content & WebsiteSettings)
  hooks/                 # useDebounce, useAdminApi
  types/                 # Shared TypeScript interfaces
  constants/             # Nav items, RBAC hierarchy, section metadata, upload limits
scripts/
  seed.ts                # Idempotent env-driven database seed script
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and update the values:

```bash
cp .env.example .env.local
```

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Required variables:
- `MONGODB_URI` — MongoDB Atlas connection string or local/Docker MongoDB URI
- `JWT_SECRET` — strong random secret (min 32 chars recommended)
- `NEXT_PUBLIC_SITE_URL` — e.g. `http://localhost:3000` (or production domain)
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — used **only** by `npm run seed`

### 3. Run MongoDB (optional local Docker)

```bash
docker run -d --name mongo -p 27017:27017 mongo:7
```

Or paste your **MongoDB Atlas** URI directly into `MONGODB_URI`.

### 4. Seed the Database

```bash
npm run seed
```

The seed script is **idempotent**: it safely skips existing records and creates your initial `super_admin` from `.env.local` (never hardcoded), plus initial `WebsiteSettings`, banners, categories, products, services, blogs, testimonials, and editable `home` / `about` pages.

### 5. Start Development Server

```bash
npm run dev
```

- Public Website: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin/login`
- Health Check: `http://localhost:3000/api/health`
- Dynamic Sitemap: `http://localhost:3000/sitemap.xml`
- Robots: `http://localhost:3000/robots.txt`

## Verification Scripts

```bash
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint check
npm run build       # Production Next.js build
npm run start       # Run production server locally
```

## Image Storage (Dev vs Production)

- **Development (`STORAGE_PROVIDER=local`):** Images are validated by MIME type, size (max 5 MB), and binary magic bytes (SVG scripts rejected), stored in `uploads/` with unique filenames, and served safely via `/api/uploads/[filename]`.
- **Production (`STORAGE_PROVIDER=cloudinary`):** Serverless hosts (such as Vercel) have ephemeral filesystems. Set `STORAGE_PROVIDER=cloudinary` along with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for persistent cloud media storage.

## Key Security Features

- Passwords hashed with `bcryptjs` (cost 12)
- Signed HS256 JWT stored in `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookie
- Double protection on `/admin/*`: Next.js `src/proxy.ts` + server-side layout/page session verification
- Every admin API route verifies auth & minimum role (`viewer` / `editor` / `admin` / `super_admin`)
- Public API routes expose only `published` / `active` content
- Rate limiting on login (`/api/auth/login`) and public enquiries (`/api/enquiries`)
- Same-origin verification for state-changing browser requests
- Strict Zod validation prevents mass assignment
- Allowlist HTML sanitization on rich text content before save and before render
- Formula-injection neutralization on CSV enquiry exports

## Production Deployment

1. Provision a MongoDB Atlas cluster and restrict network/user access cleanly.
2. Configure `STORAGE_PROVIDER=cloudinary` for persistent image uploads.
3. Set all environment variables from `.env.example` in your hosting platform (`MONGODB_URI`, `JWT_SECRET`, `NEXT_PUBLIC_SITE_URL`, Cloudinary keys).
4. Run `npm run seed` once against the production database (using a strong password via env vars).
5. Deploy with `npm run build` and `npm run start` (or Vercel / Docker / Node.js host).
