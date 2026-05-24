<?php

namespace App\Http\Requests\UserSetting;

use App\Http\Requests\BaseRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;
use Illuminate\Validation\Rule;

class UpdateRequest extends BaseRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'notifications_enabled' => [
                'bail',
                'sometimes',
                'required',
                'boolean',
            ],
            'theme' => [
                'bail',
                'sometimes',
                'required',
                Rule::enum(UserSettingThemeType::class),
            ],
            'language' => [
                'bail',
                'sometimes',
                'required',
                Rule::enum(UserSettingLanguageType::class),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'notifications_enabled.required' => 'Notifikasi wajib diisi.',
            'notifications_enabled.boolean' => 'Notifikasi harus berupa boolean.',

            'theme.required' => 'Tema wajib diisi.',
            'theme.enum' => 'Tema tidak valid (light, dark, system).',
            
            'language.required' => 'Bahasa wajib diisi.',
            'language.enum' => 'Bahasa tidak valid (en, id).',
        ];
    }
}
