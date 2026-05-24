<?php

namespace App\Http\Requests\User;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rules\Password;
use App\Http\Requests\BaseRequest;

class RegisterRequest extends BaseRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // 'bail' berarti menghentikan validasi untuk field ini jika aturan pertama sudah gagal.
        // jika username kosong (required gagal), Laravel langsung stop dan tidak akan mengecek (string, max:255).
        return [
            'username' => [
                'bail',
                'required',
                'string',
                'max:255',
            ],
            'email' => [
                'bail',
                'required',
                'email',
                'unique:users,email',
                'max:255',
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
            'username.required' => 'Username wajib diisi.',
            'username.string' => 'Username harus berupa string.',
            'username.max' => 'Username maksimal 255 karakter.',

            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar.',
            'email.max' => 'Email maksimal 255 karakter.',

            'password.required' => 'Password wajib diisi.',
            'password.confirmed' => 'Konfirmasi password salah.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.letters' => 'Password wajib mengandung setidaknya satu huruf.',
            'password.numbers' => 'Password wajib mengandung setidaknya satu angka.',
            'password.uncompromised' => 'Password ini terlalu umum atau terdeteksi bocor di internet. Silakan ganti!',
        ];
    }
}
