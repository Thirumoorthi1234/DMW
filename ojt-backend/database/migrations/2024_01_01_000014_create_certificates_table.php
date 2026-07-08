<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('program_id');
            $table->date('issued_date');
            $table->string('cert_number', 50)->unique();
            $table->string('file_path', 255)->nullable();
            $table->unsignedBigInteger('issued_by');
            $table->unsignedBigInteger('signed_by')->nullable();
            $table->enum('status', ['issued', 'revoked'])->default('issued');
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users');
            $table->foreign('program_id')->references('id')->on('programs');
            $table->foreign('issued_by')->references('id')->on('users');
            $table->foreign('signed_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
