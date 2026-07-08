<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reskill_trainings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('skill_matrix_id');
            $table->unsignedBigInteger('skill_matrix_item_id');
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('program_id')->nullable();
            
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'assessed'])->default('scheduled');
            
            $table->decimal('assessment_score', 5, 2)->nullable();
            $table->boolean('assessment_passed')->default(false);
            
            $table->dateTime('scheduled_at')->nullable();
            $table->dateTime('launched_at')->nullable();
            $table->dateTime('completed_at')->nullable();
            
            $table->timestamps();

            $table->foreign('skill_matrix_id')->references('id')->on('skill_matrices')->onDelete('cascade');
            $table->foreign('skill_matrix_item_id')->references('id')->on('skill_matrix_items')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users');
            $table->foreign('program_id')->references('id')->on('programs')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reskill_trainings');
    }
};
