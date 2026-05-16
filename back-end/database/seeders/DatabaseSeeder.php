<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserSetting;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Membuat akun Admin menggunakan Penugasan Langsung (Direct Assignment)
        $admin = new User();
        $admin->username = 'Super Admin';
        $admin->email = 'admin@chat.com';
        $admin->password = 'password123'; // Otomatis terenkripsi karena casts() 'hashed'
        
        // Atribut role tetap bisa diisi karena kita pakai Penugasan Langsung (bukan Mass Assignment)
        $admin->role = 'admin'; 
        
        $admin->save();

        // 2. Wajib membuat UserSetting agar akun tidak error saat login/query
        UserSetting::create([
            'user_id' => $admin->user_id,
        ]);
        
        // (Opsional) Jika Anda butuh contoh User biasa
        $user = new User();
        $user->username = 'Budi Santoso';
        $user->email = 'budi@chat.com';
        $user->password = 'password123';
        $user->role = 'user';
        $user->save();

        UserSetting::create([
            'user_id' => $user->user_id,
        ]);
    }
}
