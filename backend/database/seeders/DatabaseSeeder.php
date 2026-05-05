<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            LeaveTypeSeeder::class,
            UserSeeder::class,
            LeaveBalanceSeeder::class,
        ]);
    }
}
