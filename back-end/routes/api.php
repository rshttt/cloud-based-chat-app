<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\UserSettingController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\ParticipantController;
use App\Http\Controllers\Api\MessageController;
use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:sanctum']]);

Route::post('/register', [UserController::class, 'register'])->middleware('throttle:3,1');
Route::post('/login', [UserController::class, 'login'])->middleware('throttle:3,1');

Route::middleware('auth:sanctum')->group(function () {
    // User API routes
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/search', [UserController::class, 'searchUser']);
    Route::get('/user', [UserController::class, 'showSelf']);
    Route::get('/user/{user_id}', [UserController::class, 'showAnother']);
    Route::put('/user/update-email', [UserController::class, 'updateEmail']);
    Route::put('/user/update-password', [UserController::class, 'updatePassword']);
    Route::put('/user/update-profile', [UserController::class, 'updateProfile']);
    Route::put('/user/toggle-status', [UserController::class, 'toggleStatus']);
    Route::delete('/user/delete', [UserController::class, 'destroy']);
    Route::post('/logout', [UserController::class, 'logout']);

    // User setting API routes
    Route::get('/user-settings', [UserSettingController::class, 'index']);
    Route::get('/user-setting', [UserSettingController::class, 'show']);
    Route::post('/user-setting/create', [UserSettingController::class, 'store']);
    Route::put('/user-setting/update', [UserSettingController::class, 'update']);
    Route::put('/user-setting/set-default', [UserSettingController::class, 'setDefault']);

    // Conversation API routes
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::get('/conversation/user', [ConversationController::class, 'indexAsUser']);
    Route::post('/conversation/create', [ConversationController::class, 'store']);
    Route::get('/conversation/{conversation_id}', [ConversationController::class, 'show']);
    Route::put('/conversation/{conversation_id}/update', [ConversationController::class, 'update']);
    Route::delete('/conversation/{conversation_id}/delete', [ConversationController::class, 'destroy']);

    // Participant API routes
    Route::get('/participants', [ParticipantController::class, 'index']);
    Route::get('/participant/{conversation_id}', [ParticipantController::class, 'indexByConversation']);
    Route::get('/participant', [ParticipantController::class, 'indexByUser']);
    Route::post('/participant/{conversation_id}/{user_id}/add-member', [ParticipantController::class, 'addMember']);
    Route::get('/participant/{conversation_id}/{user_id}', [ParticipantController::class, 'show']);
    Route::put('/participant/{conversation_id}/{user_id}/toggle-role', [ParticipantController::class, 'toggleParticipantRole']);
    Route::delete('/participant/{conversation_id}/{user_id}/kick-admin', [ParticipantController::class, 'kickMember']);
    Route::delete('/participant/{conversation_id}/leave', [ParticipantController::class, 'leave']);

    // Message API routes
    Route::get('/messages', [MessageController::class, 'index']);
    Route::get('/message/{conversation_id}', [MessageController::class, 'indexByConversation']);
    Route::post('/message/{conversation_id}/send', [MessageController::class, 'store']);
    Route::put('/message/{conversation_id}/read', [MessageController::class, 'setRead']);
    Route::put('/message/{message_id}/update', [MessageController::class, 'update']);
    Route::delete('/message/{message_id}/delete', [MessageController::class, 'destroy']);
});

// >middleware('auth:sanctum');
