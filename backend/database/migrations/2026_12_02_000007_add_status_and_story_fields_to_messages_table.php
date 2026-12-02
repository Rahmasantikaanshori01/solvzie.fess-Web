<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            if (!Schema::hasColumn('messages', 'is_read')) {
                $table->boolean('is_read')->default(false)->index()->after('sender_hint');
            }
            if (!Schema::hasColumn('messages', 'read_at')) {
                $table->timestamp('read_at')->nullable()->after('is_read');
            }
            if (!Schema::hasColumn('messages', 'is_archived')) {
                $table->boolean('is_archived')->default(false)->index()->after('read_at');
            }
            if (!Schema::hasColumn('messages', 'archived_at')) {
                $table->timestamp('archived_at')->nullable()->after('is_archived');
            }
            if (!Schema::hasColumn('messages', 'story_published_at')) {
                $table->timestamp('story_published_at')->nullable()->after('archived_at');
            }
            if (!Schema::hasColumn('messages', 'story_shared_count')) {
                $table->unsignedInteger('story_shared_count')->default(0)->after('story_published_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $columns = array_values(array_filter(
                ['is_read', 'read_at', 'is_archived', 'archived_at', 'story_published_at', 'story_shared_count'],
                fn (string $col): bool => Schema::hasColumn('messages', $col),
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
