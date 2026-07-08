<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('employee_id', 50)->nullable()->unique();
            $table->string('name', 150);
            $table->string('email', 150)->unique();
            $table->string('password', 255);
            $table->enum('role', ['admin', 'manager', 'trainer', 'user'])->default('user');
            $table->unsignedBigInteger('department_id')->nullable();
            $table->string('profile_photo', 255)->nullable();
            $table->string('phone', 20)->nullable();
            $table->tinyInteger('is_active')->default(1);
            $table->dateTime('last_login')->nullable();
            $table->string('remember_token', 100)->nullable();
            $table->timestamps();

            $table->foreign('department_id')->references('id')->on('departments')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
