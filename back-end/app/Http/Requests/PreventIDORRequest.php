<?php

namespace App\Http\Requests;

use Illuminate\Http\Exceptions\HttpResponseException;
use App\Http\Requests\BaseRequest;

class PreventIDORRequest extends BaseRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Verifikasi Otorisasi (Mencegah IDOR):
        // Memastikan ID asli si pemegang Token sama persis dengan ID target di URL agar suatu user tidak bisa mengotak-atik/meretas akun milik user lain.
        return (string) $this->user()->user_id === (string) $this->route('user_id');
    }

    /**
     * Handle a failed authorization attempt.
     */
    protected function failedAuthorization()
    {
        throw new HttpResponseException(
            $this->errorResponse('forbidden: user can only view or edit their own account', 403)
        );
    }
}
