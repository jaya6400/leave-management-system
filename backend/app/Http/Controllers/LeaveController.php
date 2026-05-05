<?php

namespace App\Http\Controllers;

use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\LeaveBalance;
use App\Services\LeaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveController extends Controller
{
    public function __construct(private LeaveService $leaveService) {}

    // GET /api/leave-types
    public function leaveTypes(): JsonResponse
    {
        return response()->json(LeaveType::all());
    }

    // GET /api/leave/balance
    public function balance(Request $request): JsonResponse
    {
        $balances = LeaveBalance::with('leaveType')
            ->where('user_id', $request->user()->id)
            ->where('year', now()->year)
            ->get()
            ->map(fn ($b) => [
                'id'             => $b->id,
                'leave_type'     => $b->leaveType->name,
                'total_days'     => $b->total_days,
                'used_days'      => $b->used_days,
                'remaining_days' => $b->remaining_days,
            ]);

        return response()->json($balances);
    }

    // POST /api/leave/apply
    public function apply(Request $request): JsonResponse
    {
        $data = $request->validate([
            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'start_date'    => ['required', 'date', 'after_or_equal:today'],
            'end_date'      => ['required', 'date', 'after_or_equal:start_date'],
            'reason'        => ['required', 'string', 'min:10', 'max:500'],
        ]);

        $leaveRequest = $this->leaveService->applyLeave($request->user(), $data);

        return response()->json([
            'message' => 'Leave request submitted successfully.',
            'data'    => $leaveRequest->load('leaveType'),
        ], 201);
    }

    // GET /api/leave/my-requests
    public function myRequests(Request $request): JsonResponse
    {
        $requests = LeaveRequest::with('leaveType')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($requests);
    }

    // GET /api/admin/leave/requests
    public function allRequests(): JsonResponse
    {
        $requests = LeaveRequest::with(['user', 'leaveType', 'reviewer'])
            ->latest()
            ->get();

        return response()->json($requests);
    }

    // POST /api/admin/leave/review/{id}
    public function review(Request $request, LeaveRequest $leaveRequest): JsonResponse
    {
        $data = $request->validate([
            'action'     => ['required', 'in:approve,reject'],
            'admin_note' => ['nullable', 'string', 'max:300'],
        ]);

        if ($data['action'] === 'approve') {
            $result = $this->leaveService->approveRequest($leaveRequest, $request->user(), $data['admin_note'] ?? null);
        } else {
            $result = $this->leaveService->rejectRequest($leaveRequest, $request->user(), $data['admin_note'] ?? null);
        }

        return response()->json([
            'message' => 'Request ' . strtolower($data['action']) . 'd successfully.',
            'data'    => $result,
        ]);
    }

    // GET /api/admin/dashboard
    public function dashboard(): JsonResponse
    {
        return response()->json($this->leaveService->getDashboardStats());
    }
}
