<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Enums\UserSetting\UserSettingLanguageType;
use App\Enums\UserSetting\UserSettingThemeType;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('user_settings', function (Blueprint $table) {
            $table
                ->foreignUuid('user_id')
                ->primary()
                ->constrained('users', 'user_id')
                ->cascadeOnDelete();
                
            $table
                ->boolean('notifications_enabled')
                ->default(true);
            $table
                ->enum(
                    'theme', UserSettingThemeType::values()
                )->default(UserSettingThemeType::default());
            $table
                ->enum(
                    'language', UserSettingLanguageType::values()
                )->default(UserSettingLanguageType::default());
                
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
