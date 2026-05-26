<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\UserSetting;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;
use App\Http\Requests\AdminOnlyRequest;
use App\Http\Requests\UserSetting\StoreRequest;
use App\Http\Requests\UserSetting\UpdateRequest;

class UserSettingController extends Controller
{
    /**
     * Mendapatkan semua daftar UserSetting di sistem (Khusus Admin).
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $userSettings = UserSetting::with('user')->get();
    
            return $this->successResponse('user setting retrieved successfully', 200, [
                'user_setting' => $userSettings,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Membuat konfigurasi UserSetting baru.
     */
    public function store(StoreRequest $request)
    {
        try {
            $validatedData = $request->validated();
    
            $userSetting = UserSetting::create($validatedData);
    
            return $this->successResponse('created user setting successfully', 201, [
                'user_setting' => $userSetting,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mendapatkan konfigurasi UserSetting milik User yang sedang login.
     */
    public function show(Request $request)
    {
        try {
            $userSetting = $request->user()->setting;
    
            return $this->successResponse('user setting retrieved successfully', 200, [
                'user_setting' => $userSetting,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengubah konfigurasi UserSetting milik User yang sedang login.
     */
    public function update(UpdateRequest $request)
    {
        try {
            $userSetting = $request->user()->setting;
    
            // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
            // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
            $validatedData = $request->validated();
    
            if (empty($validatedData)) {
                return $this->errorResponse('no changes were sent', 422);
            }
    
            $userSetting->update($validatedData);
    
            return $this->successResponse('user setting updated successfully', 200, [
                'user_setting' => $userSetting,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengembalikan konfigurasi UserSetting ke nilai bawaan (Default).
     */
    public function setDefault(Request $request)
    {
        try {
            $userSetting = $request->user()->setting;
    
            $userSetting->update([
                'theme' => UserSettingThemeType::default(),
                'language' => UserSettingLanguageType::default(),
                'notifications_enabled' => true,
            ]);
        
            return $this->successResponse('user setting set to default successfully', 200, [
                'user_setting' => $userSetting,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
