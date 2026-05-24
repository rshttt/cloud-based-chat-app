<?php

namespace App\Http\Requests\UserSetting;

use App\Http\Requests\AdminOnlyRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;

class StoreRequest extends AdminOnlyRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'user_id' => [
                'bail',
                'required',
                'string',
                'max:255',
                'exists:users,user_id',
                'unique:user_settings,user_id',
            ],
            'notifications_enabled' => [
                'bail',
                'required',
                'boolean',
            ],
            'theme' => [
                'bail',
                'required',
                Rule::enum(UserSettingThemeType::class),
            ],
            'language' => [
                'bail',
                'required',
                Rule::enum(UserSettingLanguageType::class),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.required' => 'User ID wajib diisi.',
            'user_id.string' => 'User ID harus berupa string.',
            'user_id.max' => 'User ID maksimal 255 karakter.',
            'user_id.exists' => 'User ID tidak ditemukan.',
            'user_id.unique' => 'User ID sudah memiliki setting.',

            'notifications_enabled.required' => 'Notifikasi wajib diisi.',
            'notifications_enabled.boolean' => 'Notifikasi harus berupa boolean.',

            'theme.required' => 'Tema wajib diisi.',
            'theme.enum' => 'Tema tidak valid.',

            'language.required' => 'Bahasa wajib diisi.',
            'language.enum' => 'Bahasa tidak valid.',
        ];
    }
}
