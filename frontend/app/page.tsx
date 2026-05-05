"use client";

import { useEffect, useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: "employee" | "admin";
  department?: string | null;
};

type LeaveType = {
  id: number;
  name: string;
  days_allowed: number;
};

type LeaveBalance = {
  id: number;
  leave_type: string;
  total_days: number;
  used_days: number;
  remaining_days: number;
};

type LeaveRequest = {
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

type DashboardStats = {
  total_requests: number;
  pending_requests: number;
  approved_requests: number;
  rejected_requests: number;
  total_employees: number;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

async function apiFetch(path: string, token?: string, init?: RequestInit) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Accept": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const json = await response.json().catch(() => null);
    const message = json?.message || response.statusText;
    throw new Error(message);
  }

  return response.json();
}

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    department: "",
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
    action: "approve",
    admin_note: "",
  });
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    const saved = window.localStorage.getItem("lm_token");
    if (saved) {
      setToken(saved);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    setLoading(true);
    apiFetch("/me", token)
      .then((data) => {
        setUser(data.user);
        setError(null);
      })
      .catch((err) => {
        setToken(null);
        setUser(null);
        window.localStorage.removeItem("lm_token");
        setError(err.message || "Unable to load user.");
      })
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      return;
    }

    if (user.role === "employee") {
      fetchEmployeeData(token);
    } else {
      fetchAdminData(token);
    }
  }, [user, token]);

  const isAdmin = user?.role === "admin";
  const isEmployee = user?.role === "employee";

  const authHeader = token || undefined;

  const fetchEmployeeData = async (authToken: string) => {
    setLoading(true);
    try {
      const [types, balancesResponse, myRequests] = await Promise.all([
        apiFetch("/leave-types", authToken),
        apiFetch("/leave/balance", authToken),
        apiFetch("/leave/my-requests", authToken),
      ]);

      setLeaveTypes(types);
      setBalances(balancesResponse);
      setRequests(myRequests);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminData = async (authToken: string) => {
    setLoading(true);
    try {
      const [dashboardResponse, allRequests] = await Promise.all([
        apiFetch("/admin/dashboard", authToken),
        apiFetch("/admin/leave/requests", authToken),
      ]);

      setStats(dashboardResponse);
      setRequests(allRequests);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const performAuth = async (endpoint: string, payload: object) => {
    setLoading(true);
    try {
      const json = await apiFetch(endpoint, undefined, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setToken(json.token);
      window.localStorage.setItem("lm_token", json.token);
      setUser(json.user);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    if (!authHeader) return;
    setLoading(true);
    apiFetch("/logout", authHeader, { method: "POST" })
      .finally(() => {
        window.localStorage.removeItem("lm_token");
        setToken(null);
        setUser(null);
        setLeaveTypes([]);
        setBalances([]);
        setRequests([]);
        setStats(null);
        setLoading(false);
      });
  };

  const submitApplication = async () => {
    if (!authHeader) return;
    setLoading(true);
    try {
      const payload = {
        leave_type_id: Number(form.leave_type_id),
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason,
      };
      const response = await apiFetch("/leave/apply", authHeader, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setRequests((prev) => [response.data, ...prev]);
      setForm((current) => ({ ...current, leave_type_id: "", start_date: "", end_date: "", reason: "" }));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const reviewRequest = async (requestId: number, action: "approve" | "reject") => {
    if (!authHeader) return;
    setLoading(true);
    try {
      await apiFetch(`/admin/leave/review/${requestId}`, authHeader, {
        method: "POST",
        body: JSON.stringify({ action, admin_note: reviewNotes[requestId] ?? null }),
      });
      await fetchAdminData(authHeader);
      setReviewNotes((prev) => ({ ...prev, [requestId]: "" }));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const content = useMemo(() => {
    if (!token || !user) {
      return (
        <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/40">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold">Leave Management</h1>
              <p className="text-sm text-slate-600">Login or register to manage leave requests.</p>
            </div>
            <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">
              API: {API_BASE}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <button
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "login" ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"}`}
                  onClick={() => setMode("login")}
                >
                  Login
                </button>
                <button
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "register" ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"}`}
                  onClick={() => setMode("register")}
                >
                  Register
                </button>
              </div>

              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-xl font-semibold">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
                {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

                {mode === "register" ? (
                  <label className="space-y-2 text-sm text-slate-700">
                    <span>Name</span>
                    <input
                      value={form.name}
                      onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                    />
                  </label>
                ) : null}

                <label className="space-y-2 text-sm text-slate-700">
                  <span>Email</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                  />
                </label>

                <label className="space-y-2 text-sm text-slate-700">
                  <span>Password</span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                  />
                </label>

                {mode === "register" ? (
                  <>
                    <label className="space-y-2 text-sm text-slate-700">
                      <span>Confirm Password</span>
                      <input
                        type="password"
                        value={form.password_confirmation}
                        onChange={(event) => setForm((prev) => ({ ...prev, password_confirmation: event.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                      />
                    </label>
                    <label className="space-y-2 text-sm text-slate-700">
                      <span>Department</span>
                      <input
                        value={form.department}
                        onChange={(event) => setForm((prev) => ({ ...prev, department: event.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                      />
                    </label>
                  </>
                ) : null}

                <button
                  type="button"
                  onClick={() =>
                    performAuth(mode === "login" ? "/login" : "/register", {
                      name: form.name,
                      email: form.email,
                      password: form.password,
                      password_confirmation: form.password_confirmation,
                      department: form.department,
                    })
                  }
                  disabled={loading}
                  className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Working..." : mode === "login" ? "Login" : "Register"}
                </button>
              </div>
            </section>

            <aside className="rounded-3xl bg-slate-950 p-6 text-white shadow-xl shadow-slate-900/20">
              <h2 className="text-xl font-semibold">Why this app?</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Manage leave requests, track balances, and review employee applications from one lightweight dashboard.
              </p>
              <div className="mt-6 space-y-3 text-sm leading-6">
                <p>• Login / register with email and password</p>
                <p>• Employee leave application and balance view</p>
                <p>• Admin request approval and dashboard stats</p>
              </div>
            </aside>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Leave Management Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">Signed in as {user?.name} ({user?.role})</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{user?.department || "No department"}</span>
            <button
              onClick={logout}
              className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        </div>

        {error ? <div className="rounded-3xl bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

        {isEmployee ? (
          <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
            <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div>
                <h2 className="text-xl font-semibold">Apply for Leave</h2>
                <p className="mt-1 text-sm text-slate-600">Submit your leave request and keep your balance updated.</p>
              </div>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Leave type</span>
                <select
                  value={form.leave_type_id}
                  onChange={(event) => setForm((prev) => ({ ...prev, leave_type_id: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                >
                  <option value="">Select type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name} ({type.days_allowed} days)
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm text-slate-700">
                  <span>Start date</span>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(event) => setForm((prev) => ({ ...prev, start_date: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2 text-sm text-slate-700">
                  <span>End date</span>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(event) => setForm((prev) => ({ ...prev, end_date: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                  />
                </label>
              </div>
              <label className="space-y-2 text-sm text-slate-700">
                <span>Reason</span>
                <textarea
                  value={form.reason}
                  onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                />
              </label>
              <button
                onClick={submitApplication}
                disabled={loading}
                className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit Leave Request"}
              </button>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-xl font-semibold">Leave Balance</h2>
                <div className="mt-5 space-y-3">
                  {balances.length ? (
                    balances.map((balance) => (
                      <div key={balance.id} className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-200/50">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-500">{balance.leave_type}</p>
                            <p className="text-lg font-semibold">{balance.remaining_days} days remaining</p>
                          </div>
                          <div className="text-right text-sm text-slate-600">
                            Used {balance.used_days} / {balance.total_days}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No leave balance data available.</p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-xl font-semibold">My Requests</h2>
                <div className="mt-5 space-y-3">
                  {requests.length ? (
                    requests.map((request) => (
                      <div key={request.id} className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-200/50">
                        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                          <span>{request.leaveType?.name ?? "Leave"}</span>
                          <span>{request.status}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-700">{request.start_date} → {request.end_date}</p>
                        <p className="mt-2 text-sm text-slate-600">{request.reason}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No requests submitted yet.</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {isAdmin ? (
          <section className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats ? (
                Object.entries(stats).map(([label, value]) => (
                  <div key={label} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label.replaceAll("_", " ")}</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">Loading admin stats…</p>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-xl font-semibold">Review Requests</h2>
              <p className="mt-1 text-sm text-slate-600">Approve or reject employee leave applications.</p>

              <div className="mt-6 space-y-4">
                {requests.length ? (
                  requests.map((request) => (
                    <div key={request.id} className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-200/50">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{request.user?.name} — {request.leaveType?.name}</p>
                          <p className="mt-2 text-lg font-semibold text-slate-950">{request.start_date} → {request.end_date}</p>
                          <p className="mt-2 text-sm text-slate-700">{request.reason}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-700">{request.status}</span>
                      </div>

                      <div className="mt-4 space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                        <label className="space-y-2 text-sm text-slate-700">
                          <span>Admin note</span>
                          <textarea
                            value={reviewNotes[request.id] ?? ""}
                            onChange={(event) => setReviewNotes((prev) => ({ ...prev, [request.id]: event.target.value }))}
                            rows={3}
                            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                          />
                        </label>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <button
                            onClick={() => reviewRequest(request.id, "approve")}
                            disabled={loading || request.status !== "PENDING"}
                            className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => reviewRequest(request.id, "reject")}
                            disabled={loading || request.status !== "PENDING"}
                            className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No leave requests available for review.</p>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    );
  }, [authHeader, error, form.admin_note, form.end_date, form.leave_type_id, form.name, form.password, form.password_confirmation, form.reason, form.start_date, form.department, form.email, isAdmin, isEmployee, leaveTypes, loading, requests, reviewNotes, stats, token, user, mode]);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">{content}</div>
    </main>
  );
}
