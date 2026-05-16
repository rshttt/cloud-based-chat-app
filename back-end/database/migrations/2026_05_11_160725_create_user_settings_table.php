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
        Schema::create('user_settings', function (Blueprint $table) {
            $table
                ->uuid('user_id')
                ->primary();
            $table
                ->foreign('user_id')
                ->references('user_id')
                ->on('users')
                ->cascadeOnDelete();
                
            $table
                ->boolean('notifications_enabled')
                ->default(true);
            $table
                ->enum(
                    'theme', ['light', 'dark', 'system']
                )->default('system');
            $table
                ->enum(
                    'language', [
                        'en', 
                        'id',
                    ]
                )->default('en');
                
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_settings');
    }
};
