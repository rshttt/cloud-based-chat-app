<?php

namespace App\Http\Requests\UserSetting;

use App\Http\Requests\PreventIDORRequest;
use Illuminate\Contracts\Validation\ValidationRule;
use App\Enums\UserSetting\UserSettingThemeType;
use App\Enums\UserSetting\UserSettingLanguageType;
use Illuminate\Validation\Rule;

class UpdateRequest extends PreventIDORRequest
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
                'bail', 'sometimes', 'required', 'boolean'
            ],
            'theme' => [
                'bail', 'sometimes', 'required', Rule::enum(UserSettingThemeType::class),
            ],
            'language' => [
                'bail', 'sometimes', 'required', Rule::enum(UserSettingLanguageType::class),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'notifications_enabled.required' => 'Please provide notifications enabled status.',
            'notifications_enabled.boolean' => 'Notifications enabled status must be true or false.',

            'theme.required' => 'Please provide theme.',
            'theme.enum' => 'Theme must be light, dark, or system.',
            
            'language.required' => 'Please provide language.',
            'language.enum' => 'Language must be en, id, or ms.',
        ];
    }
}
