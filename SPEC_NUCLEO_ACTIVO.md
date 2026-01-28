# Software Requirements Specification (SRS) - Núcleo Activo Gym

## 1. Project Overview
**Núcleo Activo Gym** is a management and booking system for a boutique gym located in Santiago, Chile. The system aims to automate class scheduling, partial payments (deposits), and administrative oversight.

### Business Context (Chile)
- **Location:** Av. Providencia 1234, Office 405, Santiago.
- **Currency:** Chilean Peso (CLP).
- **Payment Methods:** Webpay Plus (Transbank), Mercado Pago.
- **Key Policy:** Rescheduling allowed up to 12 hours before class.

---

## 2. Tech Stack

### Frontend
- **Framework:** React 19 (Vite)
- **Language:** TypeScript
- **Styling:** Vanilla CSS (Modern CSS variables, Flexbox/Grid)
- **Icons:** Lucide React
- **Charts:** Recharts
- **State Management:** React Context API or Zustand (recommended for scale)

### Backend (Proposed)
- **Framework:** NestJS (Node.js)
- **Database:** PostgreSQL
- **ORM:** Prisma or TypeORM
- **Authentication:** JWT + Passport.js (Bcrypt for hashing)
- **Payment Integration:** Transbank SDK / Mercado Pago SDK

### Infrastructure
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Railway / Render
- **Database:** Supabase or Managed PostgreSQL

---

## 3. System Architecture

### 3.1 Overview
The system follows a Client-Server architecture with a RESTful API.
- **Public Portal:** Server-side rendered (Next.js) or Static with React for high SEO.
- **Client/Admin Portals:** Single Page Application (SPA) logic.

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │   Client     │  │    Admin     │      │
│  │   (Public)   │  │  Dashboard   │  │    Panel     │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
│         └─────────────────┴──────────────────┘               │
│                           │                                  │
│                    React + Vite                              │
└───────────────────────────┼──────────────────────────────────┘
                            │
                     HTTP/REST API
                            │
┌───────────────────────────┼──────────────────────────────────┐
│                    BACKEND (NestJS)                          │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              API Gateway (main.ts)                   │    │
│  │         CORS, Validation, JWT Middleware             │    │
│  └────────────────────┬─────────────────────────────────┘    │
│                       │                                       │
│  ┌────────────────────┼─────────────────────────────────┐    │
│  │                 Modules                              │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │    │
│  │  │   Auth   │  │  Classes │  │Reserv.   │          │    │
│  │  │  Module  │  │  Module  │  │ Module   │          │    │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘          │    │
│  │       │             │              │                 │    │
│  │       └─────────────┴──────────────┘                 │    │
│  │                     │                                │    │
│  │              ┌──────┴──────┐                         │    │
│  │              │   Prisma    │                         │    │
│  │              │   Client    │                         │    │
│  │              └──────┬──────┘                         │    │
│  └─────────────────────┼────────────────────────────────┘    │
└────────────────────────┼──────────────────────────────────────┘
                         │
                    PostgreSQL
                         │
┌────────────────────────┼──────────────────────────────────┐
│                   DATABASE                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐           │
│  │  Users   │  │ Classes  │  │ Reservations │           │
│  └──────────┘  └──────────┘  └──────────────┘           │
└───────────────────────────────────────────────────────────┘
```

### 3.2 Modules
1.  **Public Landing:** Marketing, class search, and checkout.
2.  **Client Dashboard:** Reservation management, rescheduling, and payment history.
3.  **Admin Panel:** Class creation, attendance tracking, financial analytics.

---

## 4. Database Schema (PostgreSQL)

### `Users`
| Field | Type | Description |
|---|---|---|
| id | UUID (PK) | Unique identifier |
| email | String (Unique) | Login identifier |
| password | String (Hash) | Encrypted password |
| name | String | Full name |
| rut | String | National ID (Chile) |
| phone | String | Contact number |
| role | Enum | `CLIENT`, `ADMIN` |

### `Classes`
| Field | Type | Description |
|---|---|---|
| id | Int (PK) | Unique identifier |
| name | String | e.g. "Functional CrossFit AM" |
| instructor | String | Coach name |
| date | Date | YYYY-MM-DD |
| time | Time | HH:MM |
| capacity | Int | Max spots |
| occupied | Int | Current bookings |
| price | Float | Total price (CLP) |
| min_deposit | Float | Minimum % or fixed amount to pay |
| discipline | Enum | `CrossFit`, `Yoga`, `Lifting`, `Boxing` |

### `Reservations`
| Field | Type | Description |
|---|---|---|
| id | UUID (PK) | Format: R-XXXX |
| user_id | UUID (FK) | Reference to Users |
| class_id | Int (FK) | Reference to Classes |
| amount_paid | Float | Current amount paid |
| total_price | Float | Total at time of booking |
| payment_status | Enum | `PARTIAL`, `COMPLETE` |
| status | Enum | `CONFIRMED`, `RESCHEDULED`, `CANCELLED` |
| debt | Float | `total_price - amount_paid` |
| created_at | Timestamp | Booking date |

---

## 5. Business Logic & Rules

### 5.1 Partial Payment (Deposit)
- Users can choose to pay 100% or a minimum deposit (e.g., 30%/50%).
- **Calculation:** `Debt = Total_Price - Amount_Paid`.
- **Spot Reservation:** The spot is deducted from `Classes.occupied` only *after* successful payment confirmation from the gateway.

### 5.2 Rescheduling Logic
- **Condition:** Must be done > 12 hours before `class.date_time`.
- **Validation:** 
  1. Release spot in Class A.
  2. Increase `occupied` in Class B.
  3. If `Price(B) > Price(A)`, user must pay the difference.
  4. If `Price(B) == Price(A)`, direct switch.
  5. The original payment record is linked to the new reservation.

### 5.3 Concurrency Control (Atomic Booking)
- To prevent overbooking (2 users paying for 1 last spot):
  - Use a **distributed lock** or PostgreSQL **transactions** with `FOR UPDATE`.
  - Temporary lock (5 mins) upon entering payment gateway.

---

## 6. Design Specification

### Visual Identity
- **Theme:** Dark Mode (Premium Gym Aesthetic)
- **Primary Color:** `#00FF41` (Vibrant Green) - Used for primary actions, buttons, and status indicators.
- **Background:** `#0A0E14` (Deep Coal/Navy)
- **Surface:** `#1C222D` (Card Background)
- **Typography:** 
  - Headings: **Outfit** or **Inter** (Bold/ExtraBold)
  - Body: **Inter** (Regular/Medium)

### Components
- **Buttons:**
  - Primary: Filled Green (`#00FF41`) with Black text.
  - Secondary: Outlined Green or Ghost white.
- **Cards:** Subtle borders, glassmorphic effects (background-blur), and clear hierarchies.
- **Status Badges:**
  - `Complete`: Green pill.
  - `Partial`: Amber/Orange pill.
  - `Full`: Red indicator on class cards.

---

## 7. API Endpoints (REST)

### Auth
- `POST /auth/register`
- `POST /auth/login`

### Classes
- `GET /classes` (Filters: discipline, date, coach)
- `POST /classes` (Admin only)
- `PATCH /classes/:id` (Admin only)

### Reservations
- `GET /reservations/me` (Client history)
- `POST /reservations/book` (Initiate payment)
- `POST /reservations/confirm-payment` (Webhook from Webpay)
- `PATCH /reservations/:id/reschedule`

---

## 8. Testing Strategy

### 8.1 Unit Tests (Vitest)
- **Price Calculations:** Test deposit vs full payment logic.
- **Date Validations:** Test 12-hour limit for rescheduling.
- **Components:** Verify card rendering and button states.

### 8.2 Integration Tests
- **Database Flow:** Ensure a reservation correctly updates class capacity.
- **Auth Flow:** Verify JWT protection on admin routes.

### 8.3 E2E Tests (Playwright)
- **Happy Path:** User visits landing -> selects class -> enters data -> simulates payment -> sees confirmation in dashboard.
- **Admin Path:** Admin logs in -> creates class -> marks student balance as "Paid".

---

## 10. Suggested Backend Structure (NestJS)

```text
/backend
├── src
│   ├── modules
│   │   ├── auth        # Login/Register with JWT
│   │   ├── classes     # CRUD and Capacity Logic
│   │   ├── reservations# Booking, Rescheduling, Payments
│   │   └── users       # Profile management
│   ├── shared
│   │   ├── entities    # TypeORM/Prisma Definitions
│   │   └── guards      # Auth and Role Guards
│   ├── app.module.ts
│   └── main.ts
├── test                # Integration and Mock tests
├── .env                # Secrets (DB_URL, JWT_SECRET, WEBPAY_KEY)
└── docker-compose.yml  # Local PostgreSQL setup
```

## 11. Environment Setup

### 11.1 Local Database (Docker)
```yaml
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password
      POSTGRES_DB: nucleo_activo
    ports:
      - "5432:5432"
```

### 11.2 Key .env Variables
- `DATABASE_URL`: `postgresql://admin:password@localhost:5432/nucleo_activo`
- `JWT_SECRET`: Any strong 256-bit string.
- `WEBPAY_COMMERCE_CODE`: Provided by Transbank.
- `WEBPAY_API_KEY`: Provided by Transbank.

---

## 12. Deployment Checklist
1. **Frontend:** Build Vite app and deploy to Vercel/Netlify.
2. **Backend:** Containerize with Docker and deploy to Railway/Render.
3. **SSL:** Ensure HTTPS is enforced for secure Transbank callbacks.
4. **CORS:** Configure CORS in NestJS to allow only the production frontend domain.
