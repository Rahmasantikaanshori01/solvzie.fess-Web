<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'avatar_path')) {
                $table->string('avatar_path')->nullable()->after('status');
            }
            if (!Schema::hasColumn('users', 'notify_new_message')) {
                $table->boolean('notify_new_message')->default(true)->after('avatar_path');
            }
            if (!Schema::hasColumn('users', 'last_active_at')) {
                $table->timestamp('last_active_at')->nullable()->after('notify_new_message');
            }
            if (!Schema::hasColumn('users', 'bio')) {
                $table->string('bio', 255)->nullable()->after('last_active_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $columns = array_values(array_filter(
                ['avatar_path', 'notify_new_message', 'last_active_at', 'bio'],
                fn (string $col): bool => Schema::hasColumn('users', $col),
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
