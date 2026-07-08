<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // ─── Departments (no manager yet) ────────────────────────────────────
        $deptIds = [];
        $depts = [
            ['name' => 'Information Technology', 'code' => 'IT'],
            ['name' => 'Human Resources',        'code' => 'HR'],
            ['name' => 'Operations',              'code' => 'OPS'],
        ];
        foreach ($depts as $d) {
            $deptIds[] = DB::table('departments')->insertGetId([
                'name'       => $d['name'],
                'code'       => $d['code'],
                'manager_id' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        // ─── Users ───────────────────────────────────────────────────────────
        $adminId = DB::table('users')->insertGetId([
            'employee_id'   => 'EMP-ADM-001',
            'name'          => 'System Administrator',
            'email'         => 'admin@ojt.com',
            'password'      => Hash::make('Admin@123'),
            'role'          => 'admin',
            'department_id' => $deptIds[0],
            'is_active'     => 1,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $managerId = DB::table('users')->insertGetId([
            'employee_id'   => 'EMP-MGR-001',
            'name'          => 'Maria Santos',
            'email'         => 'manager@ojt.com',
            'password'      => Hash::make('Manager@123'),
            'role'          => 'manager',
            'department_id' => $deptIds[0],
            'is_active'     => 1,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $trainer1Id = DB::table('users')->insertGetId([
            'employee_id'   => 'EMP-TRN-001',
            'name'          => 'Juan dela Cruz',
            'email'         => 'trainer1@ojt.com',
            'password'      => Hash::make('Trainer@123'),
            'role'          => 'trainer',
            'department_id' => $deptIds[0],
            'phone'         => '09171234567',
            'is_active'     => 1,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $trainer2Id = DB::table('users')->insertGetId([
            'employee_id'   => 'EMP-TRN-002',
            'name'          => 'Ana Reyes',
            'email'         => 'trainer2@ojt.com',
            'password'      => Hash::make('Trainer@123'),
            'role'          => 'trainer',
            'department_id' => $deptIds[1],
            'phone'         => '09281234567',
            'is_active'     => 1,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $traineeIds = [];
        $trainees = [
            ['name' => 'Pedro Reyes',     'email' => 'trainee1@ojt.com', 'dept' => $deptIds[0], 'emp_id' => 'EMP-OJT-001'],
            ['name' => 'Luisa Garcia',    'email' => 'trainee2@ojt.com', 'dept' => $deptIds[0], 'emp_id' => 'EMP-OJT-002'],
            ['name' => 'Marco Bautista',  'email' => 'trainee3@ojt.com', 'dept' => $deptIds[1], 'emp_id' => 'EMP-OJT-003'],
            ['name' => 'Sofia Mendoza',   'email' => 'trainee4@ojt.com', 'dept' => $deptIds[1], 'emp_id' => 'EMP-OJT-004'],
            ['name' => 'Carlos Aquino',   'email' => 'trainee5@ojt.com', 'dept' => $deptIds[2], 'emp_id' => 'EMP-OJT-005'],
        ];
        foreach ($trainees as $t) {
            $traineeIds[] = DB::table('users')->insertGetId([
                'employee_id'   => $t['emp_id'],
                'name'          => $t['name'],
                'email'         => $t['email'],
                'password'      => Hash::make('Trainee@123'),
                'role'          => 'user',
                'department_id' => $t['dept'],
                'is_active'     => 1,
                'created_at'    => $now,
                'updated_at'    => $now,
            ]);
        }

        // Assign managers to departments
        DB::table('departments')->where('id', $deptIds[0])->update(['manager_id' => $managerId]);
        DB::table('departments')->where('id', $deptIds[1])->update(['manager_id' => $managerId]);

        // ─── Programs ────────────────────────────────────────────────────────
        $prog1Id = DB::table('programs')->insertGetId([
            'title'         => 'Web Development Fundamentals OJT',
            'description'   => 'A comprehensive OJT program covering HTML, CSS, JavaScript, and PHP basics.',
            'department_id' => $deptIds[0],
            'trainer_id'    => $trainer1Id,
            'start_date'    => Carbon::now()->subDays(30)->toDateString(),
            'end_date'      => Carbon::now()->addDays(60)->toDateString(),
            'total_hours'   => 240.00,
            'status'        => 'active',
            'approved_by'   => $managerId,
            'approved_at'   => Carbon::now()->subDays(29),
            'created_by'    => $trainer1Id,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $prog2Id = DB::table('programs')->insertGetId([
            'title'         => 'HR Operations & Employee Relations OJT',
            'description'   => 'OJT program focusing on HR processes, recruitment, and employee management.',
            'department_id' => $deptIds[1],
            'trainer_id'    => $trainer2Id,
            'start_date'    => Carbon::now()->subDays(15)->toDateString(),
            'end_date'      => Carbon::now()->addDays(75)->toDateString(),
            'total_hours'   => 180.00,
            'status'        => 'active',
            'approved_by'   => $managerId,
            'approved_at'   => Carbon::now()->subDays(14),
            'created_by'    => $trainer2Id,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        // ─── Enrollments ─────────────────────────────────────────────────────
        foreach ([$traineeIds[0], $traineeIds[1]] as $uid) {
            DB::table('enrollments')->insert([
                'program_id'     => $prog1Id,
                'user_id'        => $uid,
                'enrolled_at'    => Carbon::now()->subDays(28),
                'status'         => 'in_progress',
                'completion_pct' => rand(20, 65),
                'created_at'     => $now,
                'updated_at'     => $now,
            ]);
        }
        foreach ([$traineeIds[2], $traineeIds[3]] as $uid) {
            DB::table('enrollments')->insert([
                'program_id'     => $prog2Id,
                'user_id'        => $uid,
                'enrolled_at'    => Carbon::now()->subDays(13),
                'status'         => 'in_progress',
                'completion_pct' => rand(10, 40),
                'created_at'     => $now,
                'updated_at'     => $now,
            ]);
        }

        // ─── Modules ─────────────────────────────────────────────────────────
        $mod1Id = DB::table('modules')->insertGetId([
            'program_id'   => $prog1Id,
            'title'        => 'Introduction to Web Technologies',
            'description'  => 'Covers HTML5, CSS3, and responsive design principles.',
            'objectives'   => 'Build a responsive static webpage by end of module.',
            'duration_hrs' => 40.00,
            'order_no'     => 1,
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        $mod2Id = DB::table('modules')->insertGetId([
            'program_id'   => $prog1Id,
            'title'        => 'JavaScript & Frontend Development',
            'description'  => 'Covers DOM manipulation, ES6+, and AJAX.',
            'objectives'   => 'Implement interactive UI components using vanilla JS.',
            'duration_hrs' => 60.00,
            'order_no'     => 2,
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        $mod3Id = DB::table('modules')->insertGetId([
            'program_id'   => $prog2Id,
            'title'        => 'Recruitment & Selection Process',
            'description'  => 'Understanding end-to-end recruitment workflows.',
            'objectives'   => 'Conduct a mock recruitment cycle.',
            'duration_hrs' => 30.00,
            'order_no'     => 1,
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        // ─── Training Sessions ────────────────────────────────────────────────
        $sess1Id = DB::table('training_sessions')->insertGetId([
            'module_id'    => $mod1Id,
            'title'        => 'HTML5 Fundamentals',
            'session_date' => Carbon::now()->subDays(25)->toDateString(),
            'start_time'   => '09:00:00',
            'end_time'     => '12:00:00',
            'venue'        => 'Training Room A',
            'status'       => 'completed',
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        $sess2Id = DB::table('training_sessions')->insertGetId([
            'module_id'    => $mod1Id,
            'title'        => 'CSS3 & Flexbox',
            'session_date' => Carbon::now()->subDays(20)->toDateString(),
            'start_time'   => '09:00:00',
            'end_time'     => '12:00:00',
            'venue'        => 'Training Room A',
            'status'       => 'completed',
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        // ─── Attendance ───────────────────────────────────────────────────────
        foreach ([$traineeIds[0], $traineeIds[1]] as $uid) {
            DB::table('attendance')->insert([
                'session_id' => $sess1Id,
                'user_id'    => $uid,
                'status'     => 'present',
                'marked_by'  => $trainer1Id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
            DB::table('attendance')->insert([
                'session_id' => $sess2Id,
                'user_id'    => $uid,
                'status'     => 'present',
                'marked_by'  => $trainer1Id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        // ─── OJT Logs ────────────────────────────────────────────────────────
        DB::table('ojt_logs')->insert([
            'user_id'        => $traineeIds[0],
            'program_id'     => $prog1Id,
            'log_date'       => Carbon::now()->subDays(5)->toDateString(),
            'log_type'       => 'daily',
            'activities'     => 'Completed HTML structure for the assigned project page. Attended team stand-up.',
            'learnings'      => 'Learned semantic HTML5 elements and their importance for SEO.',
            'hours_rendered' => 8.00,
            'status'         => 'approved',
            'reviewed_by'    => $trainer1Id,
            'reviewed_at'    => Carbon::now()->subDays(4),
            'review_remarks' => 'Great work! Keep it up.',
            'submitted_at'   => Carbon::now()->subDays(5),
            'created_at'     => $now,
            'updated_at'     => $now,
        ]);
        DB::table('ojt_logs')->insert([
            'user_id'        => $traineeIds[0],
            'program_id'     => $prog1Id,
            'log_date'       => Carbon::now()->subDays(2)->toDateString(),
            'log_type'       => 'daily',
            'activities'     => 'Worked on CSS styling and responsive layout using Flexbox.',
            'learnings'      => 'Understood media queries for responsive design.',
            'hours_rendered' => 8.00,
            'status'         => 'submitted',
            'submitted_at'   => Carbon::now()->subDays(2),
            'created_at'     => $now,
            'updated_at'     => $now,
        ]);
        DB::table('ojt_logs')->insert([
            'user_id'        => $traineeIds[1],
            'program_id'     => $prog1Id,
            'log_date'       => Carbon::now()->subDays(3)->toDateString(),
            'log_type'       => 'daily',
            'activities'     => 'Built a registration form with HTML5 validation.',
            'learnings'      => 'Learned form elements, input types, and native browser validation.',
            'hours_rendered' => 7.50,
            'status'         => 'submitted',
            'submitted_at'   => Carbon::now()->subDays(3),
            'created_at'     => $now,
            'updated_at'     => $now,
        ]);

        // ─── Assessments ─────────────────────────────────────────────────────
        $assess1Id = DB::table('assessments')->insertGetId([
            'module_id'    => $mod1Id,
            'title'        => 'HTML5 Fundamentals Quiz',
            'instructions' => 'Answer all questions. Choose the best answer for multiple choice items.',
            'max_score'    => 100,
            'pass_score'   => 75,
            'time_limit'   => 30,
            'is_active'    => 1,
            'created_by'   => $trainer1Id,
            'created_at'   => $now,
            'updated_at'   => $now,
        ]);

        DB::table('assessment_questions')->insert([
            [
                'assessment_id'  => $assess1Id,
                'question_text'  => 'What does HTML stand for?',
                'question_type'  => 'multiple_choice',
                'options'        => json_encode(['HyperText Markup Language', 'HighText Machine Language', 'HyperText Machine Language', 'HyperTool Markup Language']),
                'correct_answer' => 'HyperText Markup Language',
                'points'         => 25,
                'order_no'       => 1,
                'created_at'     => $now,
                'updated_at'     => $now,
            ],
            [
                'assessment_id'  => $assess1Id,
                'question_text'  => 'The <br> tag creates a line break in HTML.',
                'question_type'  => 'true_false',
                'options'        => null,
                'correct_answer' => 'true',
                'points'         => 25,
                'order_no'       => 2,
                'created_at'     => $now,
                'updated_at'     => $now,
            ],
            [
                'assessment_id'  => $assess1Id,
                'question_text'  => 'What HTML tag is used to define an unordered list?',
                'question_type'  => 'multiple_choice',
                'options'        => json_encode(['<ol>', '<ul>', '<li>', '<list>']),
                'correct_answer' => '<ul>',
                'points'         => 25,
                'order_no'       => 3,
                'created_at'     => $now,
                'updated_at'     => $now,
            ],
            [
                'assessment_id'  => $assess1Id,
                'question_text'  => 'Briefly explain the difference between block-level and inline elements in HTML.',
                'question_type'  => 'short_answer',
                'options'        => null,
                'correct_answer' => 'Block-level elements start on a new line and take full width; inline elements flow within text.',
                'points'         => 25,
                'order_no'       => 4,
                'created_at'     => $now,
                'updated_at'     => $now,
            ],
        ]);

        // ─── Notifications ────────────────────────────────────────────────────
        DB::table('notifications')->insert([
            [
                'user_id'    => $trainer1Id,
                'title'      => 'New Log Submitted',
                'message'    => 'Pedro Reyes has submitted a daily log for review.',
                'type'       => 'info',
                'is_read'    => 0,
                'link'       => '/trainer/logs',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'user_id'    => $traineeIds[0],
                'title'      => 'Log Approved',
                'message'    => 'Your daily log for ' . Carbon::now()->subDays(5)->toDateString() . ' has been approved.',
                'type'       => 'success',
                'is_read'    => 0,
                'link'       => '/user/logs',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        // ─── Activity Logs ────────────────────────────────────────────────────
        DB::table('activity_logs')->insert([
            [
                'user_id'    => $adminId,
                'action'     => 'created',
                'model_type' => 'User',
                'model_id'   => $managerId,
                'description'=> 'Created manager account for Maria Santos',
                'ip_address' => '127.0.0.1',
                'created_at' => $now,
            ],
            [
                'user_id'    => $managerId,
                'action'     => 'approved',
                'model_type' => 'Program',
                'model_id'   => $prog1Id,
                'description'=> 'Approved program: Web Development Fundamentals OJT',
                'ip_address' => '127.0.0.1',
                'created_at' => $now,
            ],
        ]);

        $this->command->info('✅ OJT database seeded successfully!');
        $this->command->info('   admin@ojt.com     / Admin@123');
        $this->command->info('   manager@ojt.com   / Manager@123');
        $this->command->info('   trainer1@ojt.com  / Trainer@123');
        $this->command->info('   trainee1@ojt.com  / Trainee@123');
    }
}
