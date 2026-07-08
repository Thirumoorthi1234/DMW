<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skill_matrices', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('department_id');
            $table->unsignedBigInteger('trainer_id'); // Consolider
            $table->string('title', 200);
            $table->text('description')->nullable();
            
            // Workflow states
            $table->enum('status', [
                'draft', 
                'submitted', 
                'consolidated', 
                'under_review', 
                'sent_to_manager', 
                'manager_reviewed', 
                'sent_to_admin', 
                'admin_approved', 
                'framework_set', 
                'circulated', 
                'sample_verified', 
                'completed'
            ])->default('draft');
            
            // Current actor required
            $table->enum('current_reviewer_role', ['trainer', 'manager', 'admin'])->default('trainer');
            
            // Workflow actors & notes
            $table->unsignedBigInteger('manager_id')->nullable();
            $table->unsignedBigInteger('admin_id')->nullable();
            $table->text('manager_remarks')->nullable();
            $table->text('admin_remarks')->nullable();
            $table->text('framework_notes')->nullable();
            
            // Timestamps
            $table->dateTime('gap_analysis_completed_at')->nullable();
            $table->dateTime('training_scheduled_at')->nullable();
            $table->dateTime('completed_at')->nullable();
            $table->timestamps();

            $table->foreign('department_id')->references('id')->on('departments');
            $table->foreign('trainer_id')->references('id')->on('users');
            $table->foreign('manager_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('admin_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('skill_matrices');
    }
};
