<?php

namespace App\Services;

use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LeaveService
{
    public function seedBalancesForUser(User $user): void
    {
        $year  = now()->year;
        $types = LeaveType::all();

        foreach ($types as $type) {
            LeaveBalance::firstOrCreate(
                [
                    'user_id'       => $user->id,
                    'leave_type_id' => $type->id,
                    'year'          => $year,
                ],
                [
                    'total_days' => $type->days_allowed,
                    'used_days'  => 0,
                ]
            );
        }
    }

    public function applyLeave(User $user, array $data): LeaveRequest
    {
        $startDate     = \Carbon\Carbon::parse($data['start_date']);
        $endDate       = \Carbon\Carbon::parse($data['end_date']);
        $daysRequested = $startDate->diffInWeekdays($endDate) + 1;

        $balance = LeaveBalance::where([
            'user_id'       => $user->id,
            'leave_type_id' => $data['leave_type_id'],
            'year'          => now()->year,
        ])->first();

        if (! $balance) {
            throw ValidationException::withMessages([
                'leave_type_id' => 'No leave balance found for this leave type.',
            ]);
        }

        if ($balance->remaining_days < $daysRequested) {
            throw ValidationException::withMessages([
                'days' => "Insufficient balance. You have {$balance->remaining_days} day(s) remaining.",
            ]);
        }

        $overlap = LeaveRequest::where('user_id', $user->id)
            ->whereIn('status', ['PENDING', 'APPROVED'])
            ->where(function ($q) use ($data) {
                $q->whereBetween('start_date', [$data['start_date'], $data['end_date']])
                  ->orWhereBetween('end_date', [$data['start_date'], $data['end_date']])
                  ->orWhere(function ($q2) use ($data) {
                      $q2->where('start_date', '<=', $data['start_date'])
                         ->where('end_date', '>=', $data['end_date']);
                  });
            })->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'start_date' => 'You already have a leave request for the selected dates.',
            ]);
        }

        return LeaveRequest::create([
            'user_id'        => $user->id,
            'leave_type_id'  => $data['leave_type_id'],
            'start_date'     => $data['start_date'],
            'end_date'       => $data['end_date'],
            'days_requested' => $daysRequested,
            'reason'         => $data['reason'],
            'status'         => 'PENDING',
        ]);
    }

    public function approveRequest(LeaveRequest $request, User $admin, ?string $note = null): LeaveRequest
    {
        if (! $request->isPending()) {
            throw ValidationException::withMessages([
                'status' => 'Only PENDING requests can be approved.',
            ]);
        }

        DB::transaction(function () use ($request, $admin, $note) {
            $request->update([
                'status'      => 'APPROVED',
                'admin_note'  => $note,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);

            LeaveBalance::where([
                'user_id'       => $request->user_id,
                'leave_type_id' => $request->leave_type_id,
                'year'          => $request->start_date->year,
            ])->increment('used_days', $request->days_requested);
        });

        return $request->fresh(['user', 'leaveType', 'reviewer']);
    }

    public function rejectRequest(LeaveRequest $request, User $admin, ?string $note = null): LeaveRequest
    {
        if (! $request->isPending()) {
            throw ValidationException::withMessages([
                'status' => 'Only PENDING requests can be rejected.',
            ]);
        }

        $request->update([
            'status'      => 'REJECTED',
            'admin_note'  => $note,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        return $request->fresh(['user', 'leaveType', 'reviewer']);
    }

    public function getDashboardStats(): array
    {
        return [
            'total_requests'    => LeaveRequest::count(),
            'pending_requests'  => LeaveRequest::where('status', 'PENDING')->count(),
            'approved_requests' => LeaveRequest::where('status', 'APPROVED')->count(),
            'rejected_requests' => LeaveRequest::where('status', 'REJECTED')->count(),
            'total_employees'   => User::where('role', 'employee')->count(),
        ];
    }
}
