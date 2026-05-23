<?php

namespace App\Http\Requests\Participant;

use App\Enums\Participant\ParticipantRoleType;
use App\Http\Requests\BaseRequest;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;

class AdminRoleOnlyRequest extends BaseRequest
{
    private mixed $cachedConversation = null;
    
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
    
    /**
     * Handle a failed authorization attempt.
     */
    protected function failedAuthorization()
    {
        throw new HttpResponseException(
            $this->errorResponse('forbidden: you dont have access to this conversation or you are not admin', 403)
        );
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
