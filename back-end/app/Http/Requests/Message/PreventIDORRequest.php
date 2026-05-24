<?php

namespace App\Http\Requests\Message;

use App\Http\Requests\BaseRequest;

class PreventIDORRequest extends BaseRequest
{
    protected mixed $cachedMessage = null;
    protected string $errorMessage = 'Pesan ini tidak ditemukan atau anda tidak memiliki hak akses terhadap pesan ini.';

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $this->cachedMessage = $this->user()
                ->messages()
                ->where('message_id', $this->route('message_id'))
                ->first();

        return (bool) $this->cachedMessage;
    }

    public function getMessage()
    {
        return $this->cachedMessage;
    }
}
