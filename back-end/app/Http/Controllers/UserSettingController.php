<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserSetting;
use Illuminate\Validation\Rule;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;
use App\Http\Requests\AdminOnlyRequest;
use App\Http\Requests\PreventIDORRequest;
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
    
            if (!$userSetting) {
                return $this->errorResponse('failed to create user setting', 400);
            }
    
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
    public function show(PreventIDORRequest $request, string $user_id)
    {
        try {
            $userSetting = UserSetting::with('user')->find($user_id);
            
            if (!$userSetting) {
                return $this->errorResponse('user setting not found', 404);
            }
    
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
    public function update(UpdateRequest $request, string $user_id)
    {
        try {
            $userSetting = UserSetting::find($user_id);
    
            if (!$userSetting) {
                return $this->errorResponse('user setting not found', 404);
            }
    
            // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
            // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
            $validatedData = $request->validated();
    
            if (empty($validatedData)) {
                return $this->errorResponse('no changes were sent', 422);
            }
    
            $isUpdated = $userSetting->update($validatedData);

            if (!$isUpdated) {
                return $this->errorResponse('failed to update user setting', 400);
            }
    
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
    public function setDefault(PreventIDORRequest $request, string $user_id)
    {
        try {
            $userSetting = UserSetting::find($user_id);
    
            if(!$userSetting) {
                return $this->errorResponse('user setting not found', 404);
            }
    
            $isUpdated = $userSetting->update([
                'theme' => UserSettingThemeType::default(),
                'language' => UserSettingLanguageType::default(),
                'notifications_enabled' => true,
            ]);

            if (!$isUpdated) {
                return $this->errorResponse('failed to set user setting to default', 400);
            }
        
            return $this->successResponse('user setting set to default successfully', 200, [
                'user_setting' => $userSetting,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
