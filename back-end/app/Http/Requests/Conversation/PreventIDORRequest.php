<?php

namespace App\Http\Requests\Conversation;

use App\Http\Requests\BaseRequest;

class PreventIDORRequest extends BaseRequest
{
    protected mixed $cachedConversation = null;
    protected string $errorMessage = 'Percakapan ini tidak ditemukan atau anda tidak memiliki hak akses terhadap percakapan ini.';
    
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

    public function getConversation()
    {
        return $this->cachedConversation;
    }
}
