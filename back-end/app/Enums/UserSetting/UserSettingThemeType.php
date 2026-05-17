<?php

namespace App\Enums\UserSetting;

enum UserSettingThemeType: string
{
    case Light = 'light';
    case Dark = 'dark';
    case System = 'system';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::System->value;
    }
}
