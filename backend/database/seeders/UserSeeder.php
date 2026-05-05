<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name'       => 'Admin User',
                'password'   => Hash::make('password'),
                'role'       => 'admin',
                'department' => 'HR',
            ]
        );

        User::firstOrCreate(
            ['email' => 'john@example.com'],
            [
                'name'       => 'John Smith',
                'password'   => Hash::make('password'),
                'role'       => 'employee',
                'department' => 'Engineering',
            ]
        );

        User::firstOrCreate(
            ['email' => 'jane@example.com'],
            [
                'name'       => 'Jane Doe',
                'password'   => Hash::make('password'),
                'role'       => 'employee',
                'department' => 'Marketing',
            ]
        );
    }
}
