<?php

namespace App\Enums\User;

enum UserStatusType: string
{
    case Online = 'online';
    case Offline = 'offline';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::Online->value;
    }
}
