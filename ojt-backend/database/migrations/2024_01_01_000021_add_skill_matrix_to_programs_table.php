<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('programs', function (Blueprint $table) {
            $table->boolean('is_reskill')->default(false)->after('total_hours');
            $table->unsignedBigInteger('skill_matrix_id')->nullable()->after('is_reskill');
            
            $table->foreign('skill_matrix_id')->references('id')->on('skill_matrices')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('programs', function (Blueprint $table) {
            $table->dropForeign(['skill_matrix_id']);
            $table->dropColumn(['is_reskill', 'skill_matrix_id']);
        });
    }
};
