<?php

namespace App\Http\Requests\Conversation;

use Illuminate\Contracts\Validation\ValidationRule;
use App\Enums\Conversation\ConversationType;
use App\Http\Requests\BaseRequest;
use Illuminate\Validation\Rule;

class StoreRequest extends BaseRequest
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
            'type' => [
                'bail',
                'required',
                Rule::enum(ConversationType::class),
            ],
            'name' => [
                'bail',
                'required_if:type,' . ConversationType::Group->value,
                'prohibited_if:type,' . ConversationType::Direct->value,
                'nullable',
                'string',
                'max:255',
            ],
            'participants' => [
                'bail',
                'required',
                'array',
                'min:1',
            ],
            'participants.*.user_id' => [
                'bail',
                'required',
                'string',
                'max:255',
                'exists:users,user_id',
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
            'type.required' => 'Tipe percakapan wajib diisi.',
            'type.enum' => 'Tipe percakapan harus berupa ' . ConversationType::Group->value . ' atau ' . ConversationType::Direct->value . '.',

            'name.required_if' => 'Nama percakapan wajib diisi jika tipe percakapan adalah ' . ConversationType::Group->value . '.',
            'name.prohibited_if' => 'Nama percakapan tidak boleh diisi jika tipe percakapan adalah ' . ConversationType::Direct->value . '.',
            'name.string' => 'Nama percakapan harus berupa teks.',
            'name.max' => 'Nama percakapan tidak boleh lebih dari 255 karakter.',

            'participants.required' => 'Partisipan wajib diisi.',
            'participants.array' => 'Partisipan harus berupa array.',
            'participants.min' => 'Partisipan minimal harus memiliki 1 elemen.',

            'participants.*.user_id.required' => 'ID pengguna partisipan wajib diisi.',
            'participants.*.user_id.string' => 'ID pengguna partisipan harus berupa teks.',
            'participants.*.user_id.max' => 'ID pengguna partisipan tidak boleh lebih dari 255 karakter.',
            'participants.*.user_id.exists' => 'ID pengguna partisipan tidak ditemukan.',
        ];
    }
}
