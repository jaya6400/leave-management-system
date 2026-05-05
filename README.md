# Leave Management System

A lightweight, full-stack leave management system built with Laravel and Next.js, allowing employees to apply for leave and admins to review and approve requests.

## Features

### Employee Features
- ✅ Register and login with email/password
- ✅ Apply for leave with reason and date range
- ✅ View leave balance (remaining days per leave type)
- ✅ Track all leave requests and their status (PENDING → APPROVED/REJECTED)
- ✅ View admin notes on approved/rejected requests

### Admin Features
- ✅ View all employee leave requests
- ✅ Approve or reject leave requests
- ✅ Add admin notes/feedback for each decision
- ✅ Admin dashboard with statistics:
  - Total requests, Pending requests, Approved, Rejected
  - Total employees count
- ✅ Only admins can access admin routes (middleware-protected)

### Core System Logic
- Status transitions: `PENDING` → `APPROVED` or `REJECTED`
- Leave balance tracking (total days, used days, remaining days)
- Automatic balance seeding for new employees
- API-based authentication with Laravel Sanctum tokens

## Tech Stack

### Backend
- **Framework**: Laravel 11
- **Authentication**: Laravel Sanctum (API tokens)
- **Database**: PostgreSQL
- **Language**: PHP 8.3+
- **Key Dependencies**: Composer packages listed in `backend/composer.json`

### Frontend
- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: React Hooks (useState, useEffect, useMemo)
- **HTTP Client**: Fetch API with custom wrapper

### Tools & Infrastructure
- **API Testing**: Postman (optional)
- **Database**: PostgreSQL 15+ (local or Docker)
- **Package Managers**: npm (frontend), Composer (backend)

## Architecture

```
leave-management-system/
├── backend/                    # Laravel API
│   ├── app/
│   │   ├── Models/            # Eloquent models (User, LeaveRequest, LeaveBalance, LeaveType)
│   │   ├── Http/
│   │   │   ├── Controllers/   # API controllers (AuthController, LeaveController)
│   │   │   └── Middleware/    # EnsureUserIsAdmin (role protection)
│   │   └── Services/          # Business logic (AuthService, LeaveService)
│   ├── database/
│   │   ├── migrations/        # Database schema
│   │   └── seeders/           # Sample data (users, leave types, balances)
│   └── routes/api.php         # API endpoints
│
├── frontend/                   # Next.js SPA
│   ├── app/
│   │   ├── page.tsx           # Single-page app (login, dashboards)
│   │   ├── layout.tsx         # Root layout
│   │   └── globals.css        # Tailwind styles
│   └── public/                # Static assets
│
└── docs/                       # Documentation
    └── commands.txt           # Common artisan commands
```

## Setup Instructions

### Prerequisites
- PHP 8.3+
- Node.js 18+
- PostgreSQL 15+
- Composer
- npm

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   composer install
   ```

3. **Start PostgreSQL with Docker**
   ```bash
   docker run --name leave-pg \
     -e POSTGRES_DB=leave_management \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=secret \
     -p 5432:5432 \
     -d postgres:16
   ```

4. **Environment configuration**
   ```bash
   cp .env.example .env
   # Edit .env: set DB_CONNECTION=pgsql, DB_DATABASE=leave_management
   php artisan key:generate
   ```

5. **Run migrations and seeders**
   ```bash
   php artisan migrate --seed
   ```

6. **Start the backend server**
   ```bash
   php artisan serve
   # Backend runs on http://localhost:8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   ```bash
   # Create .env (if needed)
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # Frontend runs on http://localhost:3000
   ```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login with email/password
- `GET /api/me` - Get current user info
- `POST /api/logout` - Logout

### Employee Endpoints
- `GET /api/leave-types` - Get all leave types
- `GET /api/leave/balance` - Get user's leave balance
- `POST /api/leave/apply` - Submit leave request
- `GET /api/leave/my-requests` - Get user's leave requests

### Admin Endpoints
- `GET /api/admin/dashboard` - Admin statistics
- `GET /api/admin/leave/requests` - All leave requests
- `POST /api/admin/leave/review/{id}` - Approve/reject request

## AI Usage (Claude Code / GitHub Copilot)

**How AI was leveraged in this project:**

1. **Code Generation**: Used Copilot to scaffold Laravel models, controllers, migrations, and Next.js component structure
2. **API Design**: Generated RESTful endpoint implementations with proper validation and error handling
3. **Frontend Logic**: Automated form state management, API fetch logic, and conditional rendering patterns
4. **Database Migrations**: Created schema migrations with relationships (User → LeaveRequest → LeaveType)
5. **Problem Solving**: Debugged API integration issues (302 redirects, token handling) using Copilot suggestions
6. **Testing Guidance**: Got recommendations for edge cases (leave balance validation, date range checks)

**Key AI Interactions:**
- Middleware protection (`EnsureUserIsAdmin`) - Suggested middleware pattern
- Sanctum token integration - Fixed `createToken` undefined error
- React list rendering - Resolved React key warnings
- Tailwind centering - Applied CSS layout fixes

## Assumptions

1. **PostgreSQL is available** - Database connection must be configured before app runs
2. **Users have unique emails** - Email is the unique identifier for login
3. **Admin assignment is manual** - Admins are seeded in database or created with `is_admin=true` flag
4. **Weekday calculations** - Leave days are calculated using weekday differences (excludes weekends)
5. **Annual leave reset** - Leave balances are tracked by year (January-December)
6. **Single admin note** - Each request can have one final admin note (not a comment thread)
7. **No notifications** (core features implemented; notifications listed as bonus)
8. **CORS handling** - Backend configured with CORS middleware for frontend requests
9. **Stateless API** - All state persisted in database; frontend uses localStorage for auth token

## Testing the Application

### Test Users (Seeded Data)
- **Admin**: `admin@example.com` / `password`
- **Employee 1**: `john@example.com` / `password`
- **Employee 2**: `jane@example.com` / `password`

### Test Workflow
1. Login as employee
2. View leave balance
3. Apply for leave (select type, date range, reason)
4. View submitted request (status: PENDING)
5. Logout and login as admin
6. View all requests in "Review Requests"
7. Approve/reject with admin note
8. Check stats in admin dashboard

## Screenshots

> ### Admin Dashboard
> ![Admin Dashboard](./docs/screenshots/admin.PNG)

> ### Apply for Leave Dashboard
> ![Employee Dashboard](./docs/screenshots/employee-apply-leave-page.PNG)

> ### Register & Login Pages
> ![Register Page](./docs/screenshots/register.PNG)

> ![Login Page](./docs/screenshots/login.PNG)

### Login / Register Page
- Clean auth interface with email/password fields
- Toggle between login and register modes
- "Why this app?" side panel with feature overview

### Employee Dashboard
- **Leave Application Form**: Dropdown for leave type, date pickers (start/end), reason textarea
- **Leave Balance Section**: Cards showing remaining days per leave type (e.g., "10 days remaining")
- **My Requests Section**: List of submitted leave requests with status badges (PENDING/APPROVED/REJECTED)

### Admin Dashboard
- **Stats Cards**: Total requests, pending, approved, rejected, total employees (4-column grid)
- **Review Requests Section**: List of all employee leave requests with:
  - Employee name and leave type
  - Date range
  - Leave reason
  - Status badge
  - Admin note textarea
  - Approve/Reject buttons

### Responsive Design
- Mobile-optimized layout with single-column on small screens
- Grid layout adapts for tablets/desktops
- Centered UI on desktop with max width container

*Note: Add actual screenshots by replacing placeholder descriptions above*

## Git Workflow

- **Main branch**: Production-ready code
- **Feature branches**: Used during development (e.g., `feature/leave-api`, `feature/admin-dashboard`)

## Deployment

### Deploy to Vercel (Frontend)
1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Set environment variable: `NEXT_PUBLIC_API_URL` (production Laravel API URL)
4. Deploy automatically on push to main

### Deploy Backend (Laravel)
- Options: Heroku, Railway, AWS, DigitalOcean, or any PHP hosting
- Ensure PostgreSQL is available in production
- Run migrations on production: `php artisan migrate --force`
- Set `.env` variables for production (APP_KEY, DB credentials, SANCTUM_STATEFUL_DOMAINS)

## Bonus Features Implemented

- ✅ **Dashboard**: Admin stats dashboard with request counts
- ✅ **Clean UI**: Responsive Talwind CSS design with dark/light elements
- ✅ **Leave Balance Tracking**: Real-time balance display
- ❌ **Notifications**: Not yet implemented (can be added later)

## Future Enhancements

- Email notifications on leave approval/rejection
- Bulk leave import/export
- Leave request history/audit logs
- Calendar view for leave planning
- Team leave calendar
- Recurring leave rules
- Multi-level approval workflow

## License

MIT

## Author

Built for SDE Assessment
