<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

#[Fillable(
    [
        'type',
        'name',
    ]
)]

class Conversation extends Model
{
    use HasUuids;

    protected $primaryKey = 'conversation_id';

    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class, 'conversation_id', 'conversation_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'conversation_id', 'conversation_id');
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'participants', 'conversation_id', 'user_id');
    }
}
