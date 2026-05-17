<?php

namespace App\Enums\User;

enum UserRoleType: string
{
    case Admin = 'admin';
    case User = 'user';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::User->value;
    }
}
