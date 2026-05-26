<?php

namespace App\Enums\Message;

enum MessageType : string
{
    case Text = 'text';
    case Image = 'image';
    case Video = 'video';
    case File = 'file';
    case Audio = 'audio';
    case System = 'system'; // Belum di terapkan ke controller

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function default(): string
    {
        return self::Text->value;
    }
}
