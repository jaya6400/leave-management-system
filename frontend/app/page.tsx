"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { mockApiFetch } from "@/lib/mockApi";
import {
  AuthForm,
  DashboardStats,
  LeaveBalance,
  LeaveForm,
  LeaveRequest,
  LeaveType,
  User,
} from "@/types";
import AuthPage from "@/components/AuthPage";
import AdminDashboard from "@/components/AdminDashboard";
import EmployeeDashboard from "@/components/EmployeeDashboard";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  // Employee state
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [leaveForm, setLeaveForm] = useState<LeaveForm>({
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  // Admin state
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});

  // Shared
  const [requests, setRequests] = useState<LeaveRequest[]>([]);

  // ── Unified fetch — routes to mock or real API ────────────────────
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const callApi = (path: string, _token?: string, init?: RequestInit) =>
    demoMode ? mockApiFetch(path, init) : apiFetch(path, _token, init);

  // ── Restore token from localStorage (real mode only) ──────────────
  useEffect(() => {
    if (demoMode) return;
    const saved = window.localStorage.getItem("lm_token");
    if (saved) setToken(saved);
  }, [demoMode]);

  // ── Fetch current user when token changes ─────────────────────────
  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    setLoading(true);
    callApi("/me", token)
      .then((data: any) => {
        setUser(data.user);
        setError(null);
      })
      .catch((err: Error) => {
        setToken(null);
        setUser(null);
        if (!demoMode) window.localStorage.removeItem("lm_token");
        setError(err.message || "Unable to load user.");
      })
      .finally(() => setLoading(false));
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch role-specific data after user loads ─────────────────────
  useEffect(() => {
    if (!user || !token) return;
    user.role === "employee" ? fetchEmployeeData(token) : fetchAdminData(token);
  }, [user, token]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Data fetchers ─────────────────────────────────────────────────
  const fetchEmployeeData = async (authToken: string) => {
    setLoading(true);
    try {
      const [types, balancesRes, myRequests] = await Promise.all([
        callApi("/leave-types", authToken),
        callApi("/leave/balance", authToken),
        callApi("/leave/my-requests", authToken),
      ]);
      setLeaveTypes(types as LeaveType[]);
      setBalances(balancesRes as LeaveBalance[]);
      setRequests(myRequests as LeaveRequest[]);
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
      const [dashboardRes, allRequests] = await Promise.all([
        callApi("/admin/dashboard", authToken),
        callApi("/admin/leave/requests", authToken),
      ]);
      setStats(dashboardRes as DashboardStats);
      setRequests(allRequests as LeaveRequest[]);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // ── Auth handlers ─────────────────────────────────────────────────
  const handleAuth = async (mode: "login" | "register", form: AuthForm) => {
    setLoading(true);
    try {
      const json: any = await callApi(
        mode === "login" ? "/login" : "/register",
        undefined,
        { method: "POST", body: JSON.stringify(form) }
      );
      setToken(json.token);
      if (!demoMode) window.localStorage.setItem("lm_token", json.token);
      setUser(json.user);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    if (!token) return;
    setLoading(true);
    callApi("/logout", token, { method: "POST" }).finally(() => {
      if (!demoMode) window.localStorage.removeItem("lm_token");
      setToken(null);
      setUser(null);
      setLeaveTypes([]);
      setBalances([]);
      setRequests([]);
      setStats(null);
      setLoading(false);
    });
  };

  const toggleDemoMode = () => {
    setDemoMode((prev) => !prev);
    // Reset session state
    setToken(null);
    setUser(null);
    setError(null);
    setLeaveTypes([]);
    setBalances([]);
    setRequests([]);
    setStats(null);
    window.localStorage.removeItem("lm_token");
  };

  // ── Leave form handlers ───────────────────────────────────────────
  const handleLeaveFormChange = (field: keyof LeaveForm, value: string) =>
    setLeaveForm((prev) => ({ ...prev, [field]: value }));

  const submitApplication = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response: any = await callApi("/leave/apply", token, {
        method: "POST",
        body: JSON.stringify({
          leave_type_id: Number(leaveForm.leave_type_id),
          start_date: leaveForm.start_date,
          end_date: leaveForm.end_date,
          reason: leaveForm.reason,
        }),
      });
      setRequests((prev) => [response.data, ...prev]);
      setLeaveForm({ leave_type_id: "", start_date: "", end_date: "", reason: "" });
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // ── Admin review handler ──────────────────────────────────────────
  const reviewRequest = async (requestId: number, action: "approve" | "reject") => {
    if (!token) return;
    setLoading(true);
    try {
      await callApi(`/admin/leave/review/${requestId}`, token, {
        method: "POST",
        body: JSON.stringify({ action, admin_note: reviewNotes[requestId] ?? null }),
      });
      await fetchAdminData(token);
      setReviewNotes((prev) => ({ ...prev, [requestId]: "" }));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────
  if (!token || !user) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6">
          <AuthPage
            loading={loading}
            error={error}
            demoMode={demoMode}
            onToggleDemo={toggleDemoMode}
            onSubmit={handleAuth}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/40">
        {/* ── Header ── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Leave Management Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              Signed in as {user.name} ({user.role})
              {demoMode && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                  Demo mode
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">
              {user.department || "No department"}
            </span>
            <button
              onClick={logout}
              className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-3xl bg-red-50 p-4 text-sm text-red-700">{error}</div>
        )}

        {/* ── Role views ── */}
        {user.role === "employee" && (
          <EmployeeDashboard
            leaveTypes={leaveTypes}
            balances={balances}
            requests={requests}
            form={leaveForm}
            loading={loading}
            onChange={handleLeaveFormChange}
            onSubmit={submitApplication}
          />
        )}

        {user.role === "admin" && (
          <AdminDashboard
            stats={stats}
            requests={requests}
            reviewNotes={reviewNotes}
            loading={loading}
            onNoteChange={(id, val) => setReviewNotes((prev) => ({ ...prev, [id]: val }))}
            onReview={reviewRequest}
          />
        )}
      </div>
    </main>
  );
}