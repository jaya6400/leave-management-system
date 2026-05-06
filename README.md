# Leave Management System

A lightweight, full-stack leave management system built with Laravel and Next.js. Employees can apply for leave and track balances; admins can review, approve, or reject requests from a dedicated dashboard.

---

## Live Demo

- **Deployment on Netlify:** [Website Link](https://leave-management-system-jd.netlify.app/)

- **No backend needed.** Click **"Try demo"** on the login page to enable demo mode, then use one of the sample accounts below.

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | password |
| Employee | john@example.com | password |

Demo mode runs an in-memory mock API — all actions (apply, approve, reject) work within the session but reset on page refresh.

---

## Features

### Employee
- Register and login with email/password
- Apply for leave with leave type, date range, and reason
- View leave balance (remaining days per type)
- Track all submitted requests and their status
- View admin notes on approved/rejected requests

### Admin
- View all employee leave requests
- Approve or reject with optional admin notes
- Dashboard stats: total, pending, approved, rejected, total employees
- Admin routes protected by middleware

### System
- Status flow: `PENDING` → `APPROVED` / `REJECTED`
- Automatic leave balance seeding for new employees
- API authentication via Laravel Sanctum tokens
- Demo mode with clickable credential cards (no backend required)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 11, PHP 8.3+, Laravel Sanctum |
| Database | PostgreSQL 15+ |
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| HTTP | Fetch API with custom `apiFetch` wrapper |

---

## Architecture

```
leave-management-system/
├── backend/
│   ├── app/
│   │   ├── Models/            # User, LeaveRequest, LeaveBalance, LeaveType
│   │   ├── Http/
│   │   │   ├── Controllers/   # AuthController, LeaveController
│   │   │   └── Middleware/    # EnsureUserIsAdmin
│   │   └── Services/          # AuthService, LeaveService
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/api.php
│
└── frontend/
    ├── app/
    │   ├── page.tsx            # Root orchestrator (auth + routing)
    │   ├── layout.tsx
    │   └── globals.css
    ├── components/
    │   ├── AuthPage.tsx        # Login / register + demo mode toggle
    │   ├── EmployeeDashboard.tsx
    │   └── AdminDashboard.tsx
    ├── lib/
    │   ├── api.ts              # Real API fetch wrapper
    │   ├── mockApi.ts          # In-memory mock API (demo mode)
    │   └── mockData.ts         # Sample users, balances, requests
    └── types.ts                # Shared TypeScript types
```

---

## Setup

### Prerequisites
- PHP 8.3+, Composer
- Node.js 18+, npm
- PostgreSQL 15+

### Backend

```bash
cd backend
composer install

# Start PostgreSQL (Docker)
docker run --name leave-pg \
  -e POSTGRES_DB=leave_management \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=secret \
  -p 5432:5432 -d postgres:16

cp .env.example .env
# Set DB_CONNECTION=pgsql, DB_DATABASE=leave_management in .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
# → http://localhost:8000
```

### Frontend

```bash
cd frontend
npm install

# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000/api

npm run dev
# → http://localhost:3000
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register new user |
| POST | `/api/login` | Login |
| GET | `/api/me` | Current user info |
| POST | `/api/logout` | Logout |

### Employee
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leave-types` | All leave types |
| GET | `/api/leave/balance` | User's leave balance |
| POST | `/api/leave/apply` | Submit leave request |
| GET | `/api/leave/my-requests` | User's requests |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Stats |
| GET | `/api/admin/leave/requests` | All requests |
| POST | `/api/admin/leave/review/{id}` | Approve / reject |

---

## Screenshots

### Employee Dashboard
![Employee Dashboard](./docs/screenshots/employee-apply-leave-page.PNG)

### Admin Dashboard
![Admin Dashboard](./docs/screenshots/admin.PNG)

### Login / Register
![Login Page](./docs/screenshots/login.PNG)
![Register Page](./docs/screenshots/register.PNG)

### Demo Mode for Testing
![Demo mode](./docs/screenshots/demo-mode-for-testing.PNG)

### Backend APIs on Developer Tools
![APIs](./docs/screenshots/apis.PNG)

---

## AI Usage

This project used **GitHub Copilot** and **Claude** throughout development.

| Area | How AI was used |
|---|---|
| Scaffolding | Generated Laravel models, controllers, and migrations |
| API design | RESTful endpoint structure with validation and error handling |
| Frontend | Form state management, API fetch logic, conditional rendering |
| Debugging | Fixed 302 redirect issues, Sanctum `createToken` errors, React key warnings |
| Refactoring | Split monolithic `page.tsx` into `AuthPage`, `EmployeeDashboard`, `AdminDashboard` |
| Demo mode | Generated `mockApi.ts` and `mockData.ts` for frontend-only demo on Vercel |

---

## Assumptions

1. PostgreSQL must be available and configured before running the backend
2. Email is the unique identifier — no duplicate accounts
3. Admin accounts are seeded; there is no self-serve admin registration
4. Leave days exclude weekends
5. Leave balances reset annually (January–December)
6. Each request supports one admin note (not a comment thread)
7. CORS is configured on the Laravel backend for frontend requests
8. Demo mode data resets on page refresh (in-memory, by design)

---

## Deployment

### Frontend (NextJS)
1. Push to GitHub
2. Import repo in Netlify
3. Set env variable: `NEXT_PUBLIC_API_URL` → your production Laravel API URL
4. Deploy — auto-deploys on push to `main`

> The frontend works standalone on Netlify using demo mode even without a backend.

### Backend (Laravel)
Any PHP host — Heroku, Railway, AWS, DigitalOcean.

```bash
php artisan migrate --force
```

Set production `.env`: `APP_KEY`, `DB_*`, `SANCTUM_STATEFUL_DOMAINS`.

---

## What's Not Implemented (Yet)

- Email notifications on approval/rejection
- Calendar view for leave planning
- Team leave overview
- Bulk import/export
- Multi-level approval workflow
- Audit log / request history

---

## Author

Built for SDE Assessment — Jaya Dubey
