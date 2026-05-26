<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Enums\Message\MessageType;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table
                ->uuid('message_id')
                ->primary();
            
            $table
                ->foreignUuid('conversation_id')
                ->constrained('conversations', 'conversation_id')
                ->cascadeOnDelete();
            
            $table
                ->foreignUuid('sender_id')
                ->nullable()
                ->constrained('users', 'user_id')
                ->nullOnDelete();
            
            $table
                ->text('content')
                ->nullable();
            $table
                ->enum(
                    'type', MessageType::values()
                )->default(MessageType::default());
            $table
                ->boolean('is_read')
                ->default(false);
            $table
                ->timestamp('read_at')
                ->nullable();

            $table->timestamps();

            // Index
            $table->index(['conversation_id', 'created_at']);
            $table->index(['conversation_id', 'is_read', 'sender_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
