"use client";

import { LeaveBalance, LeaveForm, LeaveRequest, LeaveType } from "../types";

type Props = {
  leaveTypes: LeaveType[];
  balances: LeaveBalance[];
  requests: LeaveRequest[];
  form: LeaveForm;
  loading: boolean;
  onChange: (field: keyof LeaveForm, value: string) => void;
  onSubmit: () => void;
};

export default function EmployeeDashboard({
  leaveTypes,
  balances,
  requests,
  form,
  loading,
  onChange,
  onSubmit,
}: Props) {
  return (
    <section className="grid gap-6 xl:grid-cols-[360px_1fr]">
      {/* ── Apply for Leave ── */}
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <div>
          <h2 className="text-xl font-semibold">Apply for Leave</h2>
          <p className="mt-1 text-sm text-slate-600">
            Submit your leave request and keep your balance updated.
          </p>
        </div>

        <label className="block space-y-2 text-sm text-slate-700">
          <span>Leave type</span>
          <select
            value={form.leave_type_id}
            onChange={(e) => onChange("leave_type_id", e.target.value)}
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
          <label className="block space-y-2 text-sm text-slate-700">
            <span>Start date</span>
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => onChange("start_date", e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
            />
          </label>
          <label className="block space-y-2 text-sm text-slate-700">
            <span>End date</span>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => onChange("end_date", e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
            />
          </label>
        </div>

        <label className="block space-y-2 text-sm text-slate-700">
          <span>Reason</span>
          <textarea
            value={form.reason}
            onChange={(e) => onChange("reason", e.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
          />
        </label>

        <button
          onClick={onSubmit}
          disabled={loading}
          className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Leave Request"}
        </button>
      </div>

      {/* ── Right column ── */}
      <div className="space-y-6">
        {/* Leave Balance */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold">Leave Balance</h2>
          <div className="mt-5 space-y-3">
            {balances.length ? (
              balances.map((balance) => (
                <div
                  key={balance.id}
                  className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-200/50"
                >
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

        {/* My Requests */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold">My Requests</h2>
          <div className="mt-5 space-y-3">
            {requests.length ? (
              requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-3xl bg-white p-4 shadow-sm shadow-slate-200/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                    <span>{request.leaveType?.name ?? "Leave"}</span>
                    <span>{request.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    {request.start_date} → {request.end_date}
                  </p>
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
  );
}