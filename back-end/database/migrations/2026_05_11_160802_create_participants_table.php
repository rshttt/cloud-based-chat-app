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
            $table
                ->foreignUuid('conversation_id')
                ->constrained('conversations', 'conversation_id')
                ->cascadeOnDelete();
            
            $table
                ->foreignUuid('user_id')
                ->constrained('users', 'user_id')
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
