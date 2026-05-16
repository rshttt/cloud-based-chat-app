<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserSettingController;


Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/user/{user_id}', [UserController::class, 'show']);
    Route::put('/user/{user_id}/update-email', [UserController::class, 'updateEmail']);
    Route::put('/user/{user_id}/update-password', [UserController::class, 'updatePassword']);
    Route::put('/user/{user_id}/update-profile', [UserController::class, 'updateProfile']);
    Route::delete('/user/{user_id}/delete', [UserController::class, 'destroy']);

    Route::get('/user-settings', [UserSettingController::class, 'index']);
    Route::get('/user-settings/{user_id}', [UserSettingController::class, 'show']);
    Route::post('/user-settings/{user_id}/create', [UserSettingController::class, 'store']);
    Route::put('/user-settings/{user_id}/update', [UserSettingController::class, 'update']);
    Route::put('/user-settings/{user_id}/set-default', [UserSettingController::class, 'setDefault']);
});

// >middleware('auth:sanctum');