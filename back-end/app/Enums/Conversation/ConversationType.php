<?php

namespace App\Enums\Conversation;

enum ConversationType: string
{
    case Direct = 'direct';
    case Group = 'group';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::Direct->value;
    }
}
