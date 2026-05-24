<?php

namespace App\Http\Requests\Participant;

use App\Enums\Participant\ParticipantRoleType;
use App\Http\Requests\BaseRequest;
use App\Models\User;

class AdminRoleOnlyRequest extends BaseRequest
{
    protected mixed $cachedConversation = null;
    protected string $errorMessage = 'Anda bukan admin di grup ini atau grup ini tidak ditemukan.';
    
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $conversationID = $this->route('conversation_id');

        $this->cachedConversation = $this->user()
                ->conversations()
                ->withPivot('role')
                ->find($conversationID);

        return 
            (bool) $this->cachedConversation
            && (string) $this->cachedConversation->pivot->role === (string) ParticipantRoleType::Admin->value;
    }

    public function getConversation()
    {
        return $this->cachedConversation;
    }

    public function targetUserChecker(): bool
    {
        $targetUser = User::find($this->route('user_id'));

        return (bool) $targetUser;
    }
}
