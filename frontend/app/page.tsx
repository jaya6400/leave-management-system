"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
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

  // ── Restore token from localStorage ──────────────────────────────
  useEffect(() => {
    const saved = window.localStorage.getItem("lm_token");
    if (saved) setToken(saved);
  }, []);

  // ── Fetch current user when token changes ─────────────────────────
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

  // ── Fetch role-specific data after user loads ─────────────────────
  useEffect(() => {
    if (!user || !token) return;
    user.role === "employee" ? fetchEmployeeData(token) : fetchAdminData(token);
  }, [user, token]);

  // ── Data fetchers ─────────────────────────────────────────────────
  const fetchEmployeeData = async (authToken: string) => {
    setLoading(true);
    try {
      const [types, balancesRes, myRequests] = await Promise.all([
        apiFetch("/leave-types", authToken),
        apiFetch("/leave/balance", authToken),
        apiFetch("/leave/my-requests", authToken),
      ]);
      setLeaveTypes(types);
      setBalances(balancesRes);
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
      const [dashboardRes, allRequests] = await Promise.all([
        apiFetch("/admin/dashboard", authToken),
        apiFetch("/admin/leave/requests", authToken),
      ]);
      setStats(dashboardRes);
      setRequests(allRequests);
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
      const json = await apiFetch(mode === "login" ? "/login" : "/register", undefined, {
        method: "POST",
        body: JSON.stringify(form),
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
    if (!token) return;
    setLoading(true);
    apiFetch("/logout", token, { method: "POST" }).finally(() => {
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

  // ── Leave form handlers ───────────────────────────────────────────
  const handleLeaveFormChange = (field: keyof LeaveForm, value: string) =>
    setLeaveForm((prev) => ({ ...prev, [field]: value }));

  const submitApplication = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await apiFetch("/leave/apply", token, {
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
      await apiFetch(`/admin/leave/review/${requestId}`, token, {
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
          <AuthPage loading={loading} error={error} onSubmit={handleAuth} />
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