<?php

namespace App\Http\Requests\User;

use App\Http\Requests\BaseRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rules\Password;

class UpdatePasswordRequest extends BaseRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'current_password' => [
                'bail',
                'required',
                'string',
                'min:8',
            ],
            'password' => [
                'bail',
                'required',
                'confirmed',
                Password::min(8)->letters()->numbers()->uncompromised(),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'current_password.required' => 'Password lama wajib diisi.',
            'current_password.string' => 'Password lama harus berupa string.',
            'current_password.min' => 'Password lama minimal 8 karakter.',

            'password.required' => 'Password baru wajib diisi.',
            'password.confirmed' => 'Konfirmasi password baru salah.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.letters' => 'Password wajib mengandung setidaknya satu huruf.',
            'password.numbers' => 'Password wajib mengandung setidaknya satu angka.',
            'password.uncompromised' => 'Password ini terlalu umum atau terdeteksi bocor di internet. Silakan ganti!',
        ];
    }
}
