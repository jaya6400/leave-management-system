import {
  MOCK_BALANCES,
  MOCK_LEAVE_TYPES,
  MOCK_REQUESTS,
  MOCK_STATS,
  MOCK_USERS,
} from "@/lib/mockData";
import { LeaveRequest } from "@/types";

// In-memory state so actions (apply, approve, reject) feel real within a session
let mockRequests: LeaveRequest[] = [...MOCK_REQUESTS];
let nextRequestId = mockRequests.length + 1;

// Simulated delay to mimic a network call
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

type MockSession = { email: string } | null;
let session: MockSession = null;

export async function mockApiFetch(path: string, init?: RequestInit): Promise<unknown> {
  await delay();

  const method = init?.method?.toUpperCase() ?? "GET";
  const body = init?.body ? JSON.parse(init.body as string) : {};

  // ── POST /login ────────────────────────────────────────────────────────────
  if (path === "/login" && method === "POST") {
    const entry = MOCK_USERS[body.email];
    if (!entry || entry.password !== body.password) {
      throw new Error("Invalid credentials.");
    }
    session = { email: body.email };
    return { token: "mock-token", user: entry.user };
  }

  // ── POST /register ─────────────────────────────────────────────────────────
  if (path === "/register" && method === "POST") {
    throw new Error("Registration is disabled in demo mode.");
  }

  // ── POST /logout ───────────────────────────────────────────────────────────
  if (path === "/logout" && method === "POST") {
    session = null;
    return { message: "Logged out." };
  }

  // ── GET /me ────────────────────────────────────────────────────────────────
  if (path === "/me") {
    if (!session) throw new Error("Unauthenticated.");
    return { user: MOCK_USERS[session.email].user };
  }

  // ── GET /leave-types ───────────────────────────────────────────────────────
  if (path === "/leave-types") {
    return MOCK_LEAVE_TYPES;
  }

  // ── GET /leave/balance ─────────────────────────────────────────────────────
  if (path === "/leave/balance") {
    return MOCK_BALANCES;
  }

  // ── GET /leave/my-requests ─────────────────────────────────────────────────
  if (path === "/leave/my-requests") {
    return mockRequests;
  }

  // ── POST /leave/apply ──────────────────────────────────────────────────────
  if (path === "/leave/apply" && method === "POST") {
    if (!session) throw new Error("Unauthenticated.");
    const user = MOCK_USERS[session.email].user;
    const leaveType = MOCK_LEAVE_TYPES.find((t) => t.id === body.leave_type_id) ?? MOCK_LEAVE_TYPES[0];
    const newRequest: LeaveRequest = {
      id: nextRequestId++,
      user_id: user.id,
      leave_type_id: body.leave_type_id,
      start_date: body.start_date,
      end_date: body.end_date,
      days_requested: 1,
      status: "PENDING",
      reason: body.reason,
      user,
      leaveType,
    };
    mockRequests = [newRequest, ...mockRequests];
    return { data: newRequest };
  }

  // ── GET /admin/dashboard ───────────────────────────────────────────────────
  if (path === "/admin/dashboard") {
    return {
      ...MOCK_STATS,
      pending_requests: mockRequests.filter((r) => r.status === "PENDING").length,
      approved_requests: mockRequests.filter((r) => r.status === "APPROVED").length,
      rejected_requests: mockRequests.filter((r) => r.status === "REJECTED").length,
      total_requests: mockRequests.length,
    };
  }

  // ── GET /admin/leave/requests ──────────────────────────────────────────────
  if (path === "/admin/leave/requests") {
    return mockRequests;
  }

  // ── POST /admin/leave/review/:id ───────────────────────────────────────────
  const reviewMatch = path.match(/^\/admin\/leave\/review\/(\d+)$/);
  if (reviewMatch && method === "POST") {
    const id = Number(reviewMatch[1]);
    mockRequests = mockRequests.map((r) =>
      r.id === id
        ? {
            ...r,
            status: body.action === "approve" ? "APPROVED" : "REJECTED",
            admin_note: body.admin_note ?? null,
            reviewed_at: new Date().toISOString(),
          }
        : r
    );
    return { message: "Reviewed." };
  }

  throw new Error(`Mock: unhandled route ${method} ${path}`);
}