"use client";

import { DashboardStats, LeaveRequest } from "../types";

type Props = {
  stats: DashboardStats | null;
  requests: LeaveRequest[];
  reviewNotes: Record<number, string>;
  loading: boolean;
  onNoteChange: (requestId: number, value: string) => void;
  onReview: (requestId: number, action: "approve" | "reject") => void;
};

export default function AdminDashboard({
  stats,
  requests,
  reviewNotes,
  loading,
  onNoteChange,
  onReview,
}: Props) {
  return (
    <section className="space-y-6">
      {/* ── Stats grid ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats ? (
          Object.entries(stats).map(([label, value]) => (
            <div key={label} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                {label.replaceAll("_", " ")}
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Loading admin stats…</p>
        )}
      </div>

      {/* ── Review requests ── */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-xl font-semibold">Review Requests</h2>
        <p className="mt-1 text-sm text-slate-600">
          Approve or reject employee leave applications.
        </p>

        <div className="mt-6 space-y-4">
          {requests.length ? (
            requests.map((request) => (
              <div
                key={request.id}
                className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-200/50"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {request.user?.name} — {request.leaveType?.name}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">
                      {request.start_date} → {request.end_date}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{request.reason}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-700">
                    {request.status}
                  </span>
                </div>

                <div className="mt-4 space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <label className="block space-y-2 text-sm text-slate-700">
                    <span>Admin note</span>
                    <textarea
                      value={reviewNotes[request.id] ?? ""}
                      onChange={(e) => onNoteChange(request.id, e.target.value)}
                      rows={3}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none"
                    />
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      onClick={() => onReview(request.id, "approve")}
                      disabled={loading || request.status !== "PENDING"}
                      className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => onReview(request.id, "reject")}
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
  );
}