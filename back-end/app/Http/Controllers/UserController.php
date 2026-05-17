<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\UserSetting;
use App\Http\Requests\User\UserRegisterRequest;
use App\Http\Requests\User\UserLoginRequest;
use App\Http\Requests\User\UserUpdateEmailRequest;
use App\Http\Requests\User\UserUpdatePasswordRequest;
use App\Http\Requests\User\UserUpdateProfileRequest;
use App\Http\Requests\User\UserDestroyRequest;
use App\Http\Requests\PreventIDORRequest;
use App\Http\Requests\AdminOnlyRequest;

class UserController extends Controller
{
    /**
     * Display a listing of the users.
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $users = User::with('setting')->with('messages')->with('participants')->get();
    
            return $this->successResponse('users retrieved successfully', 200, [
                'user' => $users,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Store a newly created user in storage.
     */
    public function register(UserRegisterRequest $request)
    {
        try {
            $validatedData = $request->validated();
    
            // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
            $user = User::create($validatedData);
    
            $userSetting = UserSetting::create([
                'user_id' => $user->user_id,
            ]);
    
            if (!$user || !$userSetting) {
                return $this->errorResponse('failed to create user or user setting', 400);
            }
    
            $token = $user->createToken('auth-token-for-'.$user->user_id)->plainTextToken;
    
            return $this->successResponse('user registered successfully', 201, [
                'user' => $user,
                'token' => $token,
                'token_type' => 'Bearer',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Verify user credential and make user login.
     */
    public function login(UserLoginRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $user = User::where('email', $validatedData['email'])->first();

            if (!$user || !Hash::check($validatedData['password'], (string) $user->password)) {
                return $this->errorResponse('email or password incorrect', 401);
            }

            $token = $user->createToken('auth-token-for-'.$user->user_id)->plainTextToken;

            return $this->successResponse('login successfully', 200, [
                'user' => $user,
                'token' => $token,
                'token_type' => 'Bearer',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Display the specified user.
     */
    public function show(PreventIDORRequest $request, string $user_id)
    {
        try {
            $user = User::with('setting')->with('messages')->with('participants')->find($user_id);
            
            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            return $this->successResponse('user retrieved successfully', 200, [
                'user' => $user,
            ]);
        } catch(\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update email of the specified user in storage.
     */
    public function updateEmail(UserUpdateEmailRequest $request, string $user_id)
    {
        try {
            $user = User::find($user_id);
    
            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            $validatedData = $request->validated();
    
            if ($validatedData['current_email'] !== (string) $user->email || !Hash::check($validatedData['password'], (string) $user->password)) {
                return $this->errorResponse('current email or password incorrect', 401);
            }
    
            $user->update([
                'email' => $validatedData['email'],
            ]);
    
            return $this->successResponse('email updated successfully', 200, [
                'user' => $user,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update password of the specified user in storage.
     */
    public function updatePassword(UserUpdatePasswordRequest $request, string $user_id)
    {
        try {
            $user = User::find($user_id);
    
            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            $validatedData = $request->validated();
    
            if (!Hash::check($validatedData['current_password'], (string) $user->password)) {
                return $this->errorResponse('current password incorrect', 401);
            }
    
            // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
            $user->update([
                'password' => $validatedData['password']
            ]);
    
            return $this->successResponse('password updated successfully', 200, [
                'user' => $user,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update profile of the specified user in storage.
     */
    public function updateProfile(UserUpdateProfileRequest $request, string $user_id)
    {
        try {
            $user = User::find($user_id);
    
            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
            // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
            $validatedData = $request->validated();
    
            if (empty($validatedData)) {
                return $this->errorResponse('no changes were made', 422);
            }
    
            // Update sekaligus secara otomatis
            $user->update($validatedData);
    
            return $this->successResponse('Profile updated successfully', 200, [
                'user' => $user,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Logout the specified user.
     */
    public function logout(PreventIDORRequest $request, string $user_id)
    {
        try {
            $user = User::find($user_id);
    
            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            $user->currentAccessToken()->delete();
    
            return $this->successResponse('user logged out successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(UserDestroyRequest $request, string $user_id)
    {
        try {
            $user = User::find($user_id);
    
            if(!$user) {
                return $this->errorResponse('user not found', 404);
            }
    
            $validatedData = $request->validated();
    
            if (!Hash::check($validatedData['password'], (string) $user->password)) {
                return $this->errorResponse('password incorrect', 401);
            }
        
            $user->tokens()->delete();
            $user->delete();
        
            return $this->successResponse('user deleted successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
