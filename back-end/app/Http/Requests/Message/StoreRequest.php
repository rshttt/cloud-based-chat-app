<?php

namespace App\Http\Requests\Message;

use App\Http\Requests\Conversation\PreventIDORRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use App\Enums\Message\MessageType;

class StoreRequest extends PreventIDORRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => [
                'bail',
                'required',
                Rule::enum(MessageType::class),
            ],
            'content' => [
                'bail',
                'required',
                'string',
                'max:65535',
                Rule::when(in_array($this->type, [
                    'image',
                    'video',
                    'file',
                    'audio',
                ]), [
                    'url:http,https',
                    'max:2048',
                    'starts_with:' . config('services.media_storage.url'),
                ]),
            ],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'type.required' => 'Tipe pesan wajib diisi.',
            'type.enum' => 'Tipe pesan tidak valid.',

            'content.required' => 'Konten pesan wajib diisi.',
            'content.string' => 'Konten pesan harus berupa string.',
            'content.max' => 'Konten pesan maksimal 65.535 karakter.',
        ];
    }
}
