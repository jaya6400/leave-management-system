<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\LeaveController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Employee routes
    Route::get('/leave-types',       [LeaveController::class, 'leaveTypes']);
    Route::get('/leave/balance',     [LeaveController::class, 'balance']);
    Route::post('/leave/apply',      [LeaveController::class, 'apply']);
    Route::get('/leave/my-requests', [LeaveController::class, 'myRequests']);

    // Admin routes
    Route::middleware('can:admin')->group(function () {
        Route::get('/admin/dashboard',           [LeaveController::class, 'dashboard']);
        Route::get('/admin/leave/requests',      [LeaveController::class, 'allRequests']);
        Route::post('/admin/leave/review/{leaveRequest}', [LeaveController::class, 'review']);
    });
});
