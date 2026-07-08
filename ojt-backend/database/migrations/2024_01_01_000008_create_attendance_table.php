<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('session_id');
            $table->unsignedBigInteger('user_id');
            $table->enum('status', ['present', 'absent', 'late', 'excused'])->default('absent');
            $table->unsignedBigInteger('marked_by');
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->unique(['session_id', 'user_id'], 'unique_attendance');
            $table->foreign('session_id')->references('id')->on('training_sessions')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('marked_by')->references('id')->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
    }
};
