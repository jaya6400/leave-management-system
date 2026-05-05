<?php

namespace Database\Seeders;

use App\Models\LeaveType;
use Illuminate\Database\Seeder;

class LeaveTypeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            ['name' => 'Casual Leave',    'days_allowed' => 12],
            ['name' => 'Sick Leave',      'days_allowed' => 10],
            ['name' => 'Earned Leave',    'days_allowed' => 15],
            ['name' => 'Maternity Leave', 'days_allowed' => 90],
        ];

        foreach ($types as $type) {
            LeaveType::firstOrCreate(['name' => $type['name']], $type);
        }
    }
}
