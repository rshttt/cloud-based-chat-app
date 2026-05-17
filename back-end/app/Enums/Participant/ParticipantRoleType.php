<?php

namespace App\Enums\Participant;

enum ParticipantRoleType: string
{
    case Admin = 'admin';
    case Member = 'member';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::Member->value;
    }
}
