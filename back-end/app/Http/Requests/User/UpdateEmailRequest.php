<?php

namespace App\Http\Requests\User;

use App\Http\Requests\BaseRequest;
use Illuminate\Contracts\Validation\ValidationRule;

class UpdateEmailRequest extends BaseRequest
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
                'bail',
                'required',
                'email',
                'max:255',
            ],
            'email' => [
                'bail',
                'required',
                'email',
                'unique:users,email,' . $this->user()->user_id . ',user_id',
                'max:255',
            ],
            'password' => [
                'bail',
                'required',
                'string',
                'min:8',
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
