<?php

namespace App\Http\Requests;

use Illuminate\Http\Exceptions\HttpResponseException;
use App\Http\Requests\BaseRequest;

class AdminOnlyRequest extends BaseRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Verifikasi Otorisasi (Role-Based Access Control):
        // Memastikan hanya user berstatus 'admin' yang diizinkan melihat seluruh database user.
        return (string) $this->user()->role === 'admin';
    }

    /**
     * Handle a failed authorization attempt.
     */
    protected function failedAuthorization()
    {
        throw new HttpResponseException(
            $this->errorResponse('unauthorized to access this resource', 403)
        );
    }
}
