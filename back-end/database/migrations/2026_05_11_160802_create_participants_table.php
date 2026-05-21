<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Enums\Participant\ParticipantRoleType;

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
                    'role', ParticipantRoleType::values()
                )->default(ParticipantRoleType::default());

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
