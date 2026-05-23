<?php

namespace App\Http\Requests\Conversation;

use App\Http\Requests\BaseRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class PreventIDORRequest extends BaseRequest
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

        return (bool) $this->cachedConversation;
    }
    
    /**
     * Handle a failed authorization attempt.
     */
    protected function failedAuthorization()
    {
        throw new HttpResponseException(
            $this->errorResponse('forbidden: you dont have access to this conversation', 403)
        );
    }

    public function getConversation()
    {
        return $this->cachedConversation;
    }
}
