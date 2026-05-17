<?php

namespace App\Http\Requests\User;

use App\Http\Requests\PreventIDORRequest;
use Illuminate\Contracts\Validation\ValidationRule;

class UserUpdateProfileRequest extends PreventIDORRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'username' => [
                'bail', 'sometimes', 'required', 'string', 'max:255'
            ],
            'profile_picture_url' => [
                'bail', 'sometimes', 'required', 'url', 'max:2048'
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
