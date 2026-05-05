import {
  DashboardStats,
  LeaveBalance,
  LeaveRequest,
  LeaveType,
  User,
} from "@/types";

// ── Users ─────────────────────────────────────────────────────────────────────

export const MOCK_USERS: Record<string, { password: string; user: User }> = {
  "admin@example.com": {
    password: "password",
    user: { id: 1, name: "Admin User", email: "admin@example.com", role: "admin", department: "HR" },
  },
  "john@example.com": {
    password: "password",
    user: { id: 2, name: "John Doe", email: "john@example.com", role: "employee", department: "Engineering" },
  },
};

// ── Leave types ───────────────────────────────────────────────────────────────

export const MOCK_LEAVE_TYPES: LeaveType[] = [
  { id: 1, name: "Annual Leave", days_allowed: 20 },
  { id: 2, name: "Sick Leave", days_allowed: 10 },
  { id: 3, name: "Casual Leave", days_allowed: 5 },
];

// ── Balances (for John) ───────────────────────────────────────────────────────

export const MOCK_BALANCES: LeaveBalance[] = [
  { id: 1, leave_type: "Annual Leave", total_days: 20, used_days: 5, remaining_days: 15 },
  { id: 2, leave_type: "Sick Leave",   total_days: 10, used_days: 2, remaining_days: 8  },
  { id: 3, leave_type: "Casual Leave", total_days: 5,  used_days: 1, remaining_days: 4  },
];

// ── Requests ──────────────────────────────────────────────────────────────────

const john = MOCK_USERS["john@example.com"].user;
const admin = MOCK_USERS["admin@example.com"].user;

export const MOCK_REQUESTS: LeaveRequest[] = [
  {
    id: 1,
    user_id: 2,
    leave_type_id: 1,
    start_date: "2025-06-10",
    end_date: "2025-06-12",
    days_requested: 3,
    status: "APPROVED",
    reason: "Family vacation planned in advance.",
    admin_note: "Approved. Have a great trip!",
    reviewed_by: 1,
    reviewed_at: "2025-05-20T10:00:00Z",
    user: john,
    leaveType: MOCK_LEAVE_TYPES[0],
    reviewer: admin,
  },
  {
    id: 2,
    user_id: 2,
    leave_type_id: 2,
    start_date: "2025-05-28",
    end_date: "2025-05-29",
    days_requested: 2,
    status: "PENDING",
    reason: "Feeling unwell, need rest.",
    user: john,
    leaveType: MOCK_LEAVE_TYPES[1],
  },
  {
    id: 3,
    user_id: 2,
    leave_type_id: 3,
    start_date: "2025-04-15",
    end_date: "2025-04-15",
    days_requested: 1,
    status: "REJECTED",
    reason: "Personal errand.",
    admin_note: "Short notice — please plan ahead.",
    reviewed_by: 1,
    reviewed_at: "2025-04-14T09:30:00Z",
    user: john,
    leaveType: MOCK_LEAVE_TYPES[2],
    reviewer: admin,
  },
];

// ── Admin dashboard stats ─────────────────────────────────────────────────────

export const MOCK_STATS: DashboardStats = {
  total_requests: 3,
  pending_requests: 1,
  approved_requests: 1,
  rejected_requests: 1,
  total_employees: 1,
};