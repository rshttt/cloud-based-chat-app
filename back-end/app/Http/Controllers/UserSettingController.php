<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserSetting;
use Illuminate\Validation\Rule;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;

class UserSettingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Verifikasi Otorisasi (Role-Based Access Control):
        // Memastikan hanya user berstatus 'admin' yang diizinkan melihat seluruh database user setting.
        if ((string) $request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'unauthorized to access this resource'
            ], 403);
        }

        $userSettings = UserSetting::with('user')->get();

        return response()->json([
            'user_setting' => $userSettings,
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 'bail' berarti menghentikan validasi untuk field ini jika aturan pertama sudah gagal.
        // jika username kosong (required gagal), Laravel langsung stop dan tidak akan mengecek (string, max:255).
        $validatedData = $request->validate([
            'user_id' => [
                'bail', 'required', 'string', 'max:255'
            ],
            'notifications_enabled' => [
                'bail', 'required', 'boolean'
            ],
            'theme' => [
                'bail', 'required', Rule::enum(UserSettingThemeType::class),
            ],
            'language' => [
                'bail', 'required', Rule::enum(UserSettingLanguageType::class),
            ],
        ]);

        if ($request->user_id !== $request->user()->user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account'
            ], 403);
        }

        $userSetting = UserSetting::create($validatedData);

        if (!$userSetting) {
            return response()->json([
                'message' => 'failed to create user setting',
            ], 400);
        }

        return response()->json([
            'user_setting' => $userSetting,
            'message' => 'created user setting successfully',
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only view their own account'
            ], 403);
        }

        $userSetting = UserSetting::with('user')->find($user_id);
        
        if (!$userSetting) {
            return response()->json([
                'message' => 'user setting not found',
            ], 404);
        }

        return response()->json([
            'user_setting' => $userSetting,
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account'
            ], 403);
        }

        $userSetting = UserSetting::find($user_id);

        if (!$userSetting) {
            return response()->json([
                'message' => 'user setting not found',
            ], 404);
        }

        // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
        // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
        $validatedData = $request->validate([
            'notifications_enabled' => [
                'bail', 'sometimes', 'required', 'boolean'
            ],
            'theme' => [
                'bail', 'sometimes', 'required', Rule::enum(UserSettingThemeType::class),
            ],
            'language' => [
                'bail', 'sometimes', 'required', Rule::enum(UserSettingLanguageType::class),
            ],
        ]);

        if (empty($validatedData)) {
            return response()->json([
                'message' => 'no changes were sent',
            ], 422);
        }

        $userSetting->update($validatedData);

        return response()->json([
            'user_setting' => $userSetting,
            'message' => 'user setting updated successfully',
        ], 200);
    }

    /**
     * Set the specified resource to default value.
     */
    public function setDefault(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account to default'
            ], 403);
        }

        $userSetting = UserSetting::find($user_id);

        if(!$userSetting) {
            return response()->json([
                'message' => 'user setting not found',
            ], 404);
        }

        $userSetting->update([
            'theme' => UserSettingThemeType::default(),
            'language' => UserSettingLanguageType::default(),
            'notifications_enabled' => true,
        ]);
    
        return response()->json([
            'user_setting' => $userSetting,
            'message' => 'user setting set to default successfully',
        ], 200);
    }
}
