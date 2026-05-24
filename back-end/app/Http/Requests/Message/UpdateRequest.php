<?php

namespace App\Http\Requests\Message;

use App\Enums\Message\MessageType;
use Illuminate\Contracts\Validation\ValidationRule;

class UpdateRequest extends PreventIDORRequest
{
    protected string $errorMessage = 'Anda tidak dapat mengubah pesan ini karena bukan milik Anda atau bukan berupa teks.';

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $this->cachedMessage = $this->user()
            ->messages()
            ->where('message_id', $this->route('message_id'))
            ->where('type', MessageType::Text->value)
            ->whereNotNull('content')
            ->first();

        return (bool) $this->cachedMessage;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'content' => [
                'bail',
                'required',
                'string',
                'max:65535',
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
            'content.required' => 'Konten pesan tidak boleh kosong.',
            'content.string' => 'Konten pesan harus berupa string.',
            'content.max' => 'Konten pesan tidak boleh lebih dari 65535 karakter.',
        ];
    }
}
