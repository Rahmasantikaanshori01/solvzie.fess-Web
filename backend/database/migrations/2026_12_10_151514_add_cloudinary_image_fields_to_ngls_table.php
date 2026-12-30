<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $hasImageUrl = Schema::hasColumn('ngls', 'design_image_url');
        $hasPublicId = Schema::hasColumn('ngls', 'design_image_public_id');
        if (! $hasImageUrl || ! $hasPublicId) {
            Schema::table('ngls', function (Blueprint $table) use ($hasImageUrl, $hasPublicId) {
                if (! $hasImageUrl) {
                    $table->text('design_image_url')->nullable();
                }
                if (! $hasPublicId) {
                    $table->string('design_image_public_id')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        // Intentionally preserve existing Cloudinary columns.
        // They may have existed before this migration was recorded.
    }
};
