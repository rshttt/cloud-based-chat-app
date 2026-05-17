<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\UserSetting;

class UserController extends Controller
{
    /**
     * Display a listing of the users.
     */
    public function index(Request $request)
    {
        // Verifikasi Otorisasi (Role-Based Access Control):
        // Memastikan hanya user berstatus 'admin' yang diizinkan melihat seluruh database user.
        if ((string) $request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'unauthorized to access this resource'
            ], 403);
        }

        $users = User::with('setting')->with('messages')->with('participants')->get();

        return response()->json([
            'user' => $users,
        ], 200);
    }

    /**
     * Store a newly created user in storage.
     */
    public function register(Request $request)
    {
        
        // 'bail' berarti menghentikan validasi untuk field ini jika aturan pertama sudah gagal.
        // jika username kosong (required gagal), Laravel langsung stop dan tidak akan mengecek (string, max:255).
        $validatedData = $request->validate([
            'username' => [
                'bail', 'required', 'string', 'max:255'
            ],
            'email' => [
                'bail', 'required', 'email', 'unique:users,email', 'max:255'
            ],
            'password' => [
                'bail', 'required', 'string', 'min:8', 'confirmed'
            ],
        ]);

        // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
        $user = User::create($validatedData);

        $userSetting = UserSetting::create([
            'user_id' => $user->user_id,
        ]);

        if (!$user || !$userSetting) {
            return response()->json([
                'message' => 'failed to create user or user setting',
            ], 400);
        }

        $token = $user->createToken('auth-token-for-'.$user->user_id)->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
            'message' => 'registered successfully',
        ], 201);
    }

    /**
     * Verify user credential and make user login.
     */
    public function login(Request $request)
    {
        $validatedData = $request->validate([
            'email' => [
                'bail', 'required', 'email', 'max:255'
            ],
            'password' => [
                'bail', 'required', 'string', 'min:8'
            ],
        ]);

        $user = User::where('email', $validatedData['email'])->first();

        if (!$user || !Hash::check($validatedData['password'], (string) $user->password)) {
            return response()->json([
                'message' => 'email or password incorrect'
            ], 401);
        }

        $token = $user->createToken('auth-token-for-'.$user->user_id)->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
            'message' => 'login successfully',
        ]);
    }

    /**
     * Display the specified user.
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

        $user = User::with('setting')->with('messages')->with('participants')->find($user_id);
        
        if (!$user) {
            return response()->json([
                'message' => 'User not found',
            ], 404);
        }

        return response()->json([
            'user' => $user,
        ], 200);
    }

    /**
     * Update email of the specified user in storage.
     */
    public function updateEmail(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account'
            ], 403);
        }

        $user = User::find($user_id);

        if (!$user) {
            return response()->json([
                'message' => 'user not found',
            ], 404);
        }

        $validatedData = $request->validate([
            'current_email' => [
                'bail', 'required', 'email', 'max:255'
            ],
            'email' => [
                'bail', 'required', 'email', 'unique:users,email,'.$user_id.',user_id', 'max:255'
            ],
            'password' => [
                'bail', 'required', 'string', 'min:8'
            ],
        ]);

        if ($validatedData['current_email'] !== (string) $user->email || !Hash::check($validatedData['password'], (string) $user->password)) {
            return response()->json([
                'message' => 'current email or password incorrect'
            ], 401);
        }

        $user->update([
            'email' => $validatedData['email'],
        ]);

        return response()->json([
            'user' => $user,
            'message' => 'email updated successfully',
        ], 200);
    }

    /**
     * Update password of the specified user in storage.
     */
    public function updatePassword(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account'
            ], 403);
        }

        $user = User::find($user_id);

        if (!$user) {
            return response()->json([
                'message' => 'User not found',
            ], 404);
        }

        $validatedData = $request->validate([
            'current_password' => [
                'bail', 'required', 'string', 'min:8'
            ],
            'password' => [
                'bail', 'required', 'string', 'min:8', 'confirmed'
            ],
        ]);

        if (!Hash::check($validatedData['current_password'], (string) $user->password)) {
            return response()->json([
                'message' => 'current password incorrect'
            ], 401);
        }

        // karena di file User.php memiliki casts() ['password' => 'hashed'], Laravel akan OTOMATIS mengenkripsi password sehingga bisa langsung melempar $validatedData
        $user->update([
            'password' => $validatedData['password']
        ]);

        return response()->json([
            'user' => $user,
            'message' => 'password updated successfully',
        ], 200);
    }

    /**
     * Update profile of the specified user in storage.
     */
    public function updateProfile(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only edit their own account'
            ], 403);
        }

        $user = User::find($user_id);

        if (!$user) {
            return response()->json([
                'message' => 'User not found',
            ], 404);
        }

        // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
        // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
        $validatedData = $request->validate([
            'username' => [
                'bail', 'sometimes', 'required', 'string', 'max:255'
            ],
            'profile_picture_url' => [
                'bail', 'sometimes', 'required', 'string', 'max:2048'
            ],
        ]);

        if (empty($validatedData)) {
            return response()->json([
                'message' => 'No changes were made',
            ], 422);
        }

        // Update sekaligus secara otomatis
        $user->update($validatedData);

        return response()->json([
            'user' => $user,
            'message' => 'Profile updated successfully',
        ], 200);
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(Request $request, string $user_id)
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        if ((string) $request->user()->user_id !== $user_id) {
            return response()->json([
                'message' => 'forbidden: user can only delete their own account'
            ], 403);
        }

        $user = User::find($user_id);

        if(!$user) {
            return response()->json([
                'message' => 'user not found',
            ], 404);
        }

        $validatedData = $request->validate([
            'password' => 'bail|required|string|min:8',
        ]);

        if (!Hash::check($validatedData['password'], (string) $user->password)) {
            return response()->json([
                'message' => 'password incorrect',
            ], 401);
        }
    
        $user->tokens()->delete();
        $user->delete();
    
        return response()->json([
            'message' => 'user deleted successfully',
        ], 200);
    }
}
