<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ngls', function (Blueprint $table) {
            if (!Schema::hasColumn('ngls', 'background_type')) {
                $table->string('background_type', 20)->default('gradient')->after('slug');
            }
            if (!Schema::hasColumn('ngls', 'gradient_key')) {
                $table->string('gradient_key', 32)->default('candySunset')->after('background_type');
            }
            if (!Schema::hasColumn('ngls', 'design_image_path')) {
                $table->string('design_image_path')->nullable()->after('gradient_key');
            }
            if (!Schema::hasColumn('ngls', 'bubble_position')) {
                $table->string('bubble_position', 20)->default('tengah')->after('design_image_path');
            }
            if (!Schema::hasColumn('ngls', 'deleted_at')) {
                $table->softDeletes();
                $table->index('deleted_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('ngls', function (Blueprint $table) {
            if (Schema::hasColumn('ngls', 'deleted_at')) {
                $table->dropSoftDeletes();
            }

            $columns = array_values(array_filter(
                ['background_type', 'gradient_key', 'design_image_path', 'bubble_position'],
                fn (string $col): bool => Schema::hasColumn('ngls', $col),
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
