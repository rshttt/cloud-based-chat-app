<?php

namespace App\Http\Controllers;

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
     * Display a listing of the resource.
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
     * Store a newly created resource in storage.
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
     * Display the specified resource.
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
     * Update the specified resource in storage.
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
     * Set the specified resource to default value.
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
