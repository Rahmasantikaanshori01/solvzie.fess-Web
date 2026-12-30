<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('messages', 'song_request')) {
            Schema::table('messages', function (Blueprint $table) {
                $table->json('song_request')
                    ->nullable()
                    ->after('content');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('messages', 'song_request')) {
            Schema::table('messages', function (Blueprint $table) {
                $table->dropColumn('song_request');
            });
        }
    }
};

