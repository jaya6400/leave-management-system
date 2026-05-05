"use client";

import { useState } from "react";
import { AuthForm } from "../types";

type Props = {
  loading: boolean;
  error: string | null;
  demoMode: boolean;
  onToggleDemo: () => void;
  onSubmit: (mode: "login" | "register", form: AuthForm) => void;
};

const emptyForm: AuthForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  department: "",
};

const DEMO_CREDENTIALS = [
  { label: "Admin", email: "admin@example.com", badge: "Admin", color: "bg-violet-100 text-violet-700" },
  { label: "Employee", email: "john@example.com", badge: "Employee", color: "bg-sky-100 text-sky-700" },
];

export default function AuthPage({ loading, error, demoMode, onToggleDemo, onSubmit }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState<AuthForm>(emptyForm);

  const set = (field: keyof AuthForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const fillDemo = (email: string) =>
    setForm((prev) => ({ ...prev, email, password: "password" }));

  return (
    <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/40">
      {/* ── Header ── */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Leave Management</h1>
          <p className="text-sm text-slate-600">Login or register to manage leave requests.</p>
        </div>

        {/* Demo mode toggle */}
        <button
          onClick={onToggleDemo}
          className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
            demoMode
              ? "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
              : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${demoMode ? "bg-amber-400" : "bg-slate-400"}`} />
          {demoMode ? "Demo mode ON" : "Try demo"}
        </button>
      </div>

      {/* ── Demo credentials panel ── */}
      {demoMode && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-amber-700">
            Demo credentials — click to fill
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.email}
                onClick={() => fillDemo(cred.email)}
                className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-4 py-3 text-left transition hover:border-amber-400 hover:shadow-sm"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{cred.email}</p>
                  <p className="mt-0.5 text-xs text-slate-500">password: password</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cred.color}`}>
                  {cred.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* ── Form ── */}
        <section className="space-y-4">
          {/* Mode toggle */}
          <div className="flex items-center gap-3">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  mode === m ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"
                }`}
                onClick={() => setMode(m)}
              >
                {m === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="mb-5 text-xl font-semibold">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>

            {error && (
              <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
            )}

            {demoMode && mode === "register" && (
              <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                Registration is disabled in demo mode.
              </p>
            )}

            <div className="space-y-4">
              {mode === "register" && (
                <label className="block space-y-2 text-sm text-slate-700">
                  <span>Name</span>
                  <input
                    value={form.name}
                    onChange={set("name")}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                  />
                </label>
              )}

              <label className="block space-y-2 text-sm text-slate-700">
                <span>Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={set("email")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                />
              </label>

              <label className="block space-y-2 text-sm text-slate-700">
                <span>Password</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={set("password")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                />
              </label>

              {mode === "register" && (
                <>
                  <label className="block space-y-2 text-sm text-slate-700">
                    <span>Confirm Password</span>
                    <input
                      type="password"
                      value={form.password_confirmation}
                      onChange={set("password_confirmation")}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-slate-700">
                    <span>Department</span>
                    <input
                      value={form.department}
                      onChange={set("department")}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                    />
                  </label>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSubmit(mode, form)}
              disabled={loading}
              className="mt-6 w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Working..." : mode === "login" ? "Login" : "Register"}
            </button>
          </div>
        </section>

        {/* ── Sidebar ── */}
        <aside className="rounded-3xl bg-slate-950 p-6 text-white shadow-xl shadow-slate-900/20">
          <h2 className="text-xl font-semibold">Why this app?</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Manage leave requests, track balances, and review employee applications from one
            lightweight dashboard.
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