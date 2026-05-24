<?php

namespace App\Http\Requests\Conversation;

use App\Http\Requests\Participant\AdminRoleOnlyRequest;
use Illuminate\Contracts\Validation\ValidationRule;

class UpdateRequest extends AdminRoleOnlyRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'bail',
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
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
