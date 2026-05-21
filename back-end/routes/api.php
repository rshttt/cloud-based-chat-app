<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserSettingController;
use App\Http\Controllers\ConversationController;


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

    Route::get('/conversations/all', [ConversationController::class, 'index']);
    Route::get('/conversations', [ConversationController::class, 'indexAsUser']);
    Route::post('/conversations/create', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation_id}', [ConversationController::class, 'show']);
    Route::put('/conversations/{conversation_id}/update', [ConversationController::class, 'update']);
    Route::delete('/conversations/{conversation_id}/delete', [ConversationController::class, 'destroy']);
});

// >middleware('auth:sanctum');