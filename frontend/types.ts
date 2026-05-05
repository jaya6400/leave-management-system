export type User = {
  id: number;
  name: string;
  email: string;
  role: "employee" | "admin";
  department?: string | null;
};

export type LeaveType = {
  id: number;
  name: string;
  days_allowed: number;
};

export type LeaveBalance = {
  id: number;
  leave_type: string;
  total_days: number;
  used_days: number;
  remaining_days: number;
};

export type LeaveRequest = {
  id: number;
  user_id: number;
  leave_type_id: number;
  start_date: string;
  end_date: string;
  days_requested: number;
  status: string;
  reason: string;
  admin_note?: string | null;
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  user?: User;
  leaveType?: LeaveType;
  reviewer?: User;
};

export type DashboardStats = {
  total_requests: number;
  pending_requests: number;
  approved_requests: number;
  rejected_requests: number;
  total_employees: number;
};

export type AuthForm = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  department: string;
};

export type LeaveForm = {
  leave_type_id: string;
  start_date: string;
  end_date: string;
  reason: string;
};