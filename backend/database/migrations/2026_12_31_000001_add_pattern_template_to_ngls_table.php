<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('ngls', 'pattern_template')) {
            Schema::table('ngls', function (Blueprint $table) {
                $table->string('pattern_template', 40)
                    ->nullable()
                    ->after('gradient_key');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('ngls', 'pattern_template')) {
            Schema::table('ngls', function (Blueprint $table) {
                $table->dropColumn('pattern_template');
            });
        }
    }
};

