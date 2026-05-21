<?php

namespace App\Http\Requests\Conversation;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'bail', 'required', 'string', 'max:255',
            ]
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama percakapan wajib diisi.',
            'name.string' => 'Nama percakapan harus berupa teks.',
            'name.max' => 'Nama percakapan tidak boleh lebih dari 255 karakter.',
        ];
    }
}
