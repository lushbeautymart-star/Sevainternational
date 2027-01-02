# Seva International Pvt. Ltd. — Full-Stack Web Application

Production-ready **Angular 19 + NestJS + MongoDB** platform for **Seva International Pvt. Ltd.** (Nagpur, Maharashtra, India).

## Structure
- **`backend/`** — NestJS REST API with MongoDB (Mongoose), JWT Auth + RBAC (`ADMIN`, `STAFF`, `CUSTOMER`), Helmet, CORS, Rate Limiting, ValidationPipe, and **strict server-side compliance controls** for Pharmaceuticals.
- **`frontend/`** — Angular 19 standalone application with Signals, reactive forms, lazy-loaded routes, responsive storefront, shopping cart/checkout (Dry Fruits & Spices only), quotation modal, and protected Admin Dashboard.
- **`shopify-theme/`** — Your previously built Shopify Online Store 2.0 theme and upload ZIP (`sevainternational-shopify-theme.zip`), safely preserved.

## Business Divisions & Compliance Rules
1. **Pharmaceuticals** — B2B & B2C enquiries, **quotation-only** by default. Direct checkout and online payment are **blocked both in the UI and server-side (`OrdersService`)**. Drug licence number and prescription confirmation flags are captured for verification.
2. **Dry Fruits** — Retail & wholesale (India-wide delivery).
3. **Spices** — Retail & wholesale (India-wide delivery).

## Contact Details Configured
- **Email:** `contact.sevainternational@gmail.com`
- **Phone / WhatsApp:** `+91 9119595951`
- **Address:** `Ground Floor, Plot 303, Near Dhantoli Park, Abhyankar Road, Dhantoli, Nagpur, Maharashtra, India – 440012`

## Quick Start

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env      # Set MONGODB_URI and a strong JWT_SECRET
npm install
npm run seed              # Creates admin account + sample products
npm run start:dev         # Runs at http://localhost:3000/api
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm start                 # Runs at http://localhost:4200
```

### Admin Dashboard
Navigate to `http://localhost:4200/admin` and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` configured in `backend/.env`.
From the Admin Dashboard you can manage:
- **Enquiries** (view drug licence / Rx flags, update status workflow: `NEW` → `REVIEWING` → `QUOTED` → `VERIFIED` → `CLOSED`)
- **Products** (add/delete products; any `PHARMACEUTICALS` product is automatically locked to quotation-only)
- **Orders** (retail/wholesale Dry Fruits & Spices order fulfillment)
