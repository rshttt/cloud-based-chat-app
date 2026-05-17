<?php

namespace App\Http\Requests\User;

use App\Http\Requests\PreventIDORRequest;
use Illuminate\Contracts\Validation\ValidationRule;

class UserUpdateEmailRequest extends PreventIDORRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'current_email' => [
                'bail', 'required', 'email', 'max:255'
            ],
            'email' => [
                'bail', 'required', 'email', 'unique:users,email,'.$this->route('user_id').',user_id', 'max:255'
            ],
            'password' => [
                'bail', 'required', 'string', 'min:8'
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'current_email.required' => 'Email lama wajib diisi.',
            'current_email.email' => 'Format email lama tidak valid.',
            'current_email.max' => 'Email lama maksimal 255 karakter.',

            'email.required' => 'Email baru wajib diisi.',
            'email.email' => 'Format email baru tidak valid.',
            'email.unique' => 'Email baru sudah terdaftar.',
            'email.max' => 'Email baru maksimal 255 karakter.',

            'password.required' => 'Password wajib diisi.',
            'password.string' => 'Password harus berupa string.',
            'password.min' => 'Password minimal 8 karakter.',
        ];
    }
}
