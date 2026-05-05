"use client";

import { useState } from "react";
import { AuthForm } from "../types";

type Props = {
  loading: boolean;
  error: string | null;
  onSubmit: (mode: "login" | "register", form: AuthForm) => void;
};

const emptyForm: AuthForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  department: "",
};

export default function AuthPage({ loading, error, onSubmit }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState<AuthForm>(emptyForm);

  const set = (field: keyof AuthForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/40">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Leave Management</h1>
          <p className="text-sm text-slate-600">Login or register to manage leave requests.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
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

            <div className="space-y-4">
              {/* Name — register only */}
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

              {/* Email */}
              <label className="block space-y-2 text-sm text-slate-700">
                <span>Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={set("email")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                />
              </label>

              {/* Password */}
              <label className="block space-y-2 text-sm text-slate-700">
                <span>Password</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={set("password")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-900"
                />
              </label>

              {/* Confirm password + department — register only */}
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

            {/* ↓ mt-6 adds the extra space between last field and button */}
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