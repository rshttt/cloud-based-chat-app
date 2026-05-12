<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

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
            
            $table->uuid('conversation_id');
            $table
                ->foreign('conversation_id')
                ->references('conversation_id')
                ->on('conversations')
                ->cascadeOnDelete();
            
            $table->uuid('sender_id');
            $table
                ->foreign('sender_id')
                ->references('user_id')
                ->on('users')
                ->cascadeOnDelete();
            
            $table->text('content');
            $table
                ->enum(
                    'type', [
                        'text',
                        'file',
                        'image',
                        'audio',
                        'video',
                    ]
                )->default('text');
            $table
                ->boolean('is_read')
                ->default(false);
            $table
                ->timestamp('read_at')
                ->nullable();

            $table->timestamps();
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
