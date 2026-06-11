<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\UserSetting;
use App\Http\Requests\User\RegisterRequest;
use App\Http\Requests\User\LoginRequest;
use App\Http\Requests\User\UpdateEmailRequest;
use App\Http\Requests\User\UpdatePasswordRequest;
use App\Http\Requests\User\UpdateProfileRequest;
use App\Http\Requests\User\UpdateStatusRequest;
use App\Http\Requests\User\DestroyRequest;
use App\Http\Requests\AdminOnlyRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\User\UserStatusType;

class UserController extends Controller
{
    /**
     * Mendapatkan semua daftar User di sistem (Khusus Admin).
     */
    public function index(AdminOnlyRequest $request)
    {
        try {
            $users = User::with(['setting', 'messages', 'participants'])->paginate(25);
    
            return $this->successResponse('users retrieved successfully', 200, [
                'users' => $users,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mencari User berdasarkan username atau email (Khusus User yang sedang login).
     */
    public function searchUser(Request $request)
    {
        try {
            if (!$request->user()) {
                return $this->errorResponse('unauthorized', 401);
            }

            $validatedData = $request->validate([
                'query' => 'required|string|max:255',
            ]);

            $query = $validatedData['query'];

            $users = User::select('user_id', 'username', 'email', 'profile_picture_url')
                ->where('username', 'like', '%' . $query . '%')
                ->orWhere('email', 'like', '%' . $query . '%')
                ->cursorPaginate(25);
    
            return $this->successResponse('users retrieved successfully', 200, [
                'users' => $users,
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mendaftarkan akun User baru di sistem.
     */
    public function register(RegisterRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $userData = DB::transaction(function () use ($validatedData) {
                // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
                $user = User::create($validatedData);
        
                UserSetting::create([
                    'user_id' => $user->user_id,
                ]);

                return $user;
            });
    
            $token = $userData->createToken('auth-token-for-'.$userData->user_id)->plainTextToken;
    
            return $this->successResponse('user registered successfully', 201, [
                'user' => $userData->load('setting'),
                'token' => $token,
                'token_type' => 'Bearer',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Melakukan autentikasi User dan menerbitkan Access Token.
     */
    public function login(LoginRequest $request)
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
     * Mendapatkan profil lengkap dari User yang sedang login.
     */
    public function showSelf(Request $request)
    {
        try {
            $user = $request->user()->load(['setting', 'messages', 'participants']);
    
            return $this->successResponse('user retrieved successfully', 200, [
                'user' => $user,
            ]);
        } catch(\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mendapatkan informasi publik dari User lain.
     */
    public function showAnother(string $user_id)
    {
        try {
            $user = User::find($user_id);

            if (!$user) {
                return $this->errorResponse('user not found', 404);
            }

            return $this->successResponse('user retrieved successfully', 200, [
                'user' => $user->only([
                    'user_id',
                    'username',
                    'last_seen',
                    'status',
                    'profile_picture_url',
                ]),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengubah alamat email dari User yang sedang login.
     */
    public function updateEmail(UpdateEmailRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $user = $request->user();
    
            if (
                (string) $validatedData['current_email'] !== (string) $user->email
                || !Hash::check((string) $validatedData['password'], (string) $user->password)
            ) {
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
     * Mengubah password dari User yang sedang login.
     */
    public function updatePassword(UpdatePasswordRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $user = $request->user();
    
            if (!Hash::check((string) $validatedData['current_password'], (string) $user->password)) {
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
     * Mengubah informasi profil (Nama, Foto) dari User yang sedang login.
     */
    public function updateProfile(UpdateProfileRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $user = $request->user();
    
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
     * Mengubah status (Online/Offline) dari User yang sedang login.
     */
    public function updateStatus(UpdateStatusRequest $request)
    {
        try {
            $validatedData = $request->validated();
            
            $user = $request->user();
            
            $newState['status'] = $validatedData['status'] ?? (
                (string) $user->status === (string) UserStatusType::Online->value
                    ? UserStatusType::Offline->value 
                    : UserStatusType::Online->value
            );
            
            $newState['last_seen'] = ($newState['status'] === (string) UserStatusType::Online->value)
                ? null
                : now();
    
            $user->update($newState);
    
            return $this->successResponse('user status updated successfully', 200, [
                'user' => $user->only([
                    'user_id',
                    'username',
                    'status',
                    'last_seen'
                ]),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Mengubah status (Online/Offline) dari User yang sedang login.
     */
    public function toggleStatus(Request $request)
    {
        try {
            $user = $request->user();
            $newState = [];
            
            // Cek jika ada input status spesifik (online / offline) dari request
            $targetStatus = $request->input('status');
            
            if ($targetStatus === 'online') {
                $newState['status'] = UserStatusType::Online->value;
                $newState['last_seen'] = null;
            } elseif ($targetStatus === 'offline') {
                $newState['status'] = UserStatusType::Offline->value;
                $newState['last_seen'] = now();
            } else {
                // Logika toggle lama (default jika status tidak dikirim)
                if ((string) $user->status === (string) UserStatusType::Offline->value) {
                    $newState['status'] = UserStatusType::Online->value;
                    $newState['last_seen'] = null;
                } else {
                    $newState['status'] = UserStatusType::Offline->value;
                    $newState['last_seen'] = now();
                }
            }
     
            $user->update($newState);
    
            return $this->successResponse('user status updated successfully', 200, [
                'user' => $user->only([
                    'user_id',
                    'username',
                    'status',
                    'last_seen'
                ]),
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }


    /**
     * Menghapus Access Token dan melakukan Logout pada User.
     */
    public function logout(Request $request)
    {
        try {
            $user = $request->user();
    
            $user->currentAccessToken()->delete();
    
            return $this->successResponse('user logged out successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Menghapus akun User beserta datanya secara permanen.
     */
    public function destroy(DestroyRequest $request)
    {
        try {
            $validatedData = $request->validated();

            $user = $request->user();
    
            if (!Hash::check((string) $validatedData['password'], (string) $user->password)) {
                return $this->errorResponse('password incorrect', 401);
            }

            DB::transaction(function () use ($user) {
                $user->tokens()->delete();
                $user->delete();
            });
        
            return $this->successResponse('user deleted successfully', 200);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
