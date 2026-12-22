<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ngls', function (Blueprint $table) {
            $table->text('design_image_url')->nullable()->after('design_image_path');
            $table->string('design_image_public_id')->nullable()->after('design_image_url');
        });
    }

    public function down(): void
    {
        Schema::table('ngls', function (Blueprint $table) {
            $table->dropColumn([
                'design_image_url',
                'design_image_public_id',
            ]);
        });
    }
};