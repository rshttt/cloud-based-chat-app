<?php

namespace App\Enums\UserSetting;

enum UserSettingLanguageType: string
{
    case English = 'en';
    case Indonesian = 'id';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::English->value;
    }
}
