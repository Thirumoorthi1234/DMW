<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assessment_results', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('assessment_id');
            $table->unsignedBigInteger('user_id');
            $table->json('answers')->comment('User answers per question');
            $table->integer('score')->default(0);
            $table->tinyInteger('is_passed')->default(0);
            $table->dateTime('taken_at');
            $table->unsignedBigInteger('graded_by')->nullable();
            $table->text('feedback')->nullable();
            $table->timestamps();

            $table->foreign('assessment_id')->references('id')->on('assessments');
            $table->foreign('user_id')->references('id')->on('users');
            $table->foreign('graded_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessment_results');
    }
};
