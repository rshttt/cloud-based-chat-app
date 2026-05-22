<?php

namespace App\Http\Requests\Participant;

use Illuminate\Contracts\Validation\ValidationRule;

class StoreRequest extends AdminRoleOnlyRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'conversation_id' => [
                'bail', 'required', 'exists:conversations,conversation_id'
            ],
            'user_id' => [
                'bail', 'required', 'exists:users,user_id'
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'conversation_id.required' => 'ID percakapan wajib diisi.',
            'conversation_id.exists' => 'ID percakapan tidak ditemukan.',

            'user_id.required' => 'ID pengguna wajib diisi.',
            'user_id.exists' => 'ID pengguna tidak ditemukan.',
        ];
    }
}
