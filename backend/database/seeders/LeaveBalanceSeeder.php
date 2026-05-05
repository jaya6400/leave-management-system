<?php

namespace Database\Seeders;

use App\Models\LeaveBalance;
use App\Models\LeaveType;
use App\Models\User;
use Illuminate\Database\Seeder;

class LeaveBalanceSeeder extends Seeder
{
    public function run(): void
    {
        $year      = now()->year;
        $employees = User::where('role', 'employee')->get();
        $types     = LeaveType::all();

        foreach ($employees as $employee) {
            foreach ($types as $type) {
                LeaveBalance::firstOrCreate(
                    [
                        'user_id'       => $employee->id,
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
    }
}
