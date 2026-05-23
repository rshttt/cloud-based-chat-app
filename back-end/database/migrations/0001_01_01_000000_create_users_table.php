<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Enums\User\UserRoleType;
use App\Enums\User\UserStatusType;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table
                ->uuid('user_id')
                ->primary();
            $table->string('username');
            $table
                ->string('email')
                ->unique();
            $table->string('password');
            $table
                ->string('profile_picture_url', 2048)
                ->nullable();
            $table
                ->timestamp('last_seen')
                ->nullable();
            $table
                ->enum(
                    'status', UserStatusType::values()
                )->default(UserStatusType::default());

            $table
                ->enum(
                    'role', UserRoleType::values()
                )->default(UserRoleType::default());
            
            // $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table
                ->string('email')
                ->primary();
            $table->string('token');
            
            $table
                ->timestamp('created_at')
                ->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table
                ->string('id')
                ->primary();
            $table
                ->foreignUuid('user_id')
                ->nullable()
                ->index();
            $table
                ->string('ip_address', 45)
                ->nullable();
            $table
                ->text('user_agent')
                ->nullable();
            $table->longText('payload');
            $table
                ->integer('last_activity')
                ->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
