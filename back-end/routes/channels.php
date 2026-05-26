<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('conversation.{conversation_id}', function (User $user, string $conversation_id) {
    return $user->participants()->where('conversation_id', $conversation_id)->exists();
});
