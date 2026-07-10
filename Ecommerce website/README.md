# UmbrellaHub — Premium Umbrella & Rain Protection E-commerce Store

An enterprise-grade, premium e-commerce platform built using the **FERN Stack** (Firebase, Express.js, React.js (Vite), Node.js) and custom styled with **Tailwind CSS**.

---

## Project Structure

```
UmbrellaHub/
├── backend/
│   ├── config/             # Firestore SDK and persistent JSON database connector
│   ├── controllers/        # Express controllers for Auth, Products, Orders, etc.
│   ├── middleware/         # JWT parsing, administrator authorization check, helmet security
│   ├── routes/             # REST endpoints (auth, product, order, coupon, review, blogs)
│   ├── services/           # Nodemailer integration and PDFKit invoice compiler
│   ├── utils/              # Database seeding script (seed.js)
│   ├── data/               # Persistent JSON files (used in local mock development mode)
│   └── index.js            # Express application entry point
└── frontend/
    ├── public/             # PWA assets and manifest configurations
    └── src/
        ├── components/     # Reusable components (Canvas rain, grid cards, Navbar, Footer)
        ├── pages/          # Home, Shop (filters & grid), Product Details (360 view), Dashboard, Admin
        ├── redux/          # Redux Toolkit global store and slices
        └── services/       # Axios API client hooks
```

---

## Tech Stack & Features

- **Frontend**: React (Vite), Tailwind CSS, Redux Toolkit, Framer Motion, Recharts, Swiper.
- **Backend**: Node.js, Express.js, Firebase Admin SDK, JWT session keys, Multer, Nodemailer, PDFKit.
- **Database**: Dual Mode — Firebase Cloud Firestore or Local Persistent JSON files (default developer fallback).
- **Interactive 360° View**: Simulated dragging left/right rotates products through detailed frames on the Product Details page.
- **AI Recommendation Engine**: Backend Jaccard-like algorithm calculates similarity values based on brand, category, colors, and prices to provide recommended products.
- **PDF Invoices**: Dynamically compiles elegant invoice documents for completed checkouts and prompts automated downloads.
- **Responsive Admin Panel**: Displays sales analytics charts (via `recharts`), controls order statuses, adds/edits products, and schedules coupons.

---

## Quickstart Guide

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (v9 or higher)

### Step 1: Install Dependencies & Run Seeding (Backend)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Set up environment variables in `.env` (a fully-configured mock template is supplied by default).
3. Seed the local database:
   ```bash
   npm run seed
   ```
   *This initializes core products, test coupons, blogs, reviews, and credentials.*
4. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

### Step 2: Run the Client Application (Frontend)
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`.*

---

## Evaluation Credentials

For local evaluation, you can log in directly using the pre-seeded credentials:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Store Customer** | `customer@umbrellahub.com` | `User@hub123` |
| **Administrator** | `admin@umbrellahub.com` | `Admin@hub123` |

---

## API Summary

- **Authentication**:
  - `POST /api/auth/register` (Create client account)
  - `POST /api/auth/login` (Standard credentials login)
  - `POST /api/auth/google` (Google SSO verification)
  - `GET /api/auth/profile` (Retrieve user addresses and wishlist)
- **Products**:
  - `GET /api/products` (Filters, sort, search, and pagination query)
  - `GET /api/products/:id` (Details, specifications, and related items)
  - `GET /api/products/:id/recommendations` (AI recommendations)
- **Checkout & Orders**:
  - `POST /api/orders` (Simulated checkout, deducts stock, generates PDF invoice, logs mail)
  - `GET /api/orders/myorders` (List client past order history)
- **Promotions**:
  - `POST /api/coupons/validate` (Check expiration and calculate discounts)
