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
        Schema::create('participants', function (Blueprint $table) {
            $table->uuid('conversation_id');
            $table
                ->foreign('conversation_id')
                ->references('conversation_id')
                ->on('conversations')
                ->cascadeOnDelete();
            
            $table->uuid('user_id');
            $table
                ->foreign('user_id')
                ->references('user_id')
                ->on('users')
                ->cascadeOnDelete();
                
            $table
                ->enum(
                    'role', ['admin', 'member']
                )->default('member');

            $table->primary(['conversation_id', 'user_id']);
            
            $table
                ->timestamp('joined_at')
                ->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('participants');
    }
};
