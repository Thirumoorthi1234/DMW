<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skill_matrix_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('skill_matrix_id');
            $table->unsignedBigInteger('user_id'); // Trainee
            
            $table->string('skill_category', 100)->nullable();
            $table->string('skill_name', 200);
            
            // Ratings (1-5 scale)
            $table->tinyInteger('self_rating')->default(0);
            $table->tinyInteger('trainer_rating')->default(0);
            $table->tinyInteger('required_rating')->default(3); // Default target rating
            
            // Analysis
            $table->boolean('is_gap_flagged')->default(false);
            $table->text('remarks')->nullable();
            
            $table->timestamps();

            $table->foreign('skill_matrix_id')->references('id')->on('skill_matrices')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('skill_matrix_items');
    }
};
