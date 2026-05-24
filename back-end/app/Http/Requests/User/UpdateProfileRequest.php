<?php

namespace App\Http\Requests\User;

use App\Http\Requests\BaseRequest;
use Illuminate\Contracts\Validation\ValidationRule;

class UpdateProfileRequest extends BaseRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // 'sometimes' berarti menjalankan validasi HANYA jika field ini dikirim oleh frontend.
        // jika username tidak dikirim, Laravel abaikan. jika dikirim, isinya tidak boleh kosong (required).
        return [
            'username' => [
                'bail',
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'profile_picture_url' => [
                'bail',
                'sometimes',
                'required',
                'url:http,https',
                'max:2048',
                'starts_with:' . config('services.media_storage.url'),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'username.required' => 'Username wajib diisi.',
            'username.string' => 'Username harus berupa string.',
            'username.max' => 'Username maksimal 255 karakter.',

            'profile_picture_url.required' => 'URL foto profil wajib diisi.',
            'profile_picture_url.string' => 'URL foto profil harus berupa string.',
            'profile_picture_url.max' => 'URL foto profil maksimal 2048 karakter.',
        ];
    }
}
