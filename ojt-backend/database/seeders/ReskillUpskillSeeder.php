<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

/**
 * ReskillUpskillSeeder
 *
 * Demonstrates the full end-to-end reskill / upskill workflow:
 *
 *  Skill Matrix Statuses (in order):
 *    draft → submitted → consolidated → under_review → sent_to_manager
 *    → manager_reviewed → sent_to_admin → admin_approved → framework_set
 *    → circulated → sample_verified → completed
 *
 *  Reskill Training Statuses:
 *    scheduled → in_progress → completed → assessed
 *
 *  This seeder creates:
 *   - Extra trainees (employees) in IT, HR, OPS departments
 *   - 4 skill matrices at DIFFERENT workflow stages
 *   - Skill matrix items with gap flags (trainer_rating < required_rating)
 *   - Reskill training programs (is_reskill = true)
 *   - ReskillTraining records at every status stage
 */
class ReskillUpskillSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // ──────────────────────────────────────────────────────────────────────
        // 1. Resolve existing users & departments from the base seeder
        // ──────────────────────────────────────────────────────────────────────
        $adminUser    = DB::table('users')->where('email', 'admin@ojt.com')->first();
        $managerUser  = DB::table('users')->where('email', 'manager@ojt.com')->first();
        $trainer1User = DB::table('users')->where('email', 'trainer1@ojt.com')->first();
        $trainer2User = DB::table('users')->where('email', 'trainer2@ojt.com')->first();

        $itDeptId  = DB::table('departments')->where('code', 'IT')->value('id');
        $hrDeptId  = DB::table('departments')->where('code', 'HR')->value('id');
        $opsDeptId = DB::table('departments')->where('code', 'OPS')->value('id');

        if (!$adminUser || !$trainer1User || !$itDeptId) {
            $this->command->error('Base seeder data is missing. Run DatabaseSeeder first.');
            return;
        }

        $adminId    = $adminUser->id;
        $managerId  = $managerUser->id;
        $trainer1Id = $trainer1User->id;
        $trainer2Id = $trainer2User->id;

        // ──────────────────────────────────────────────────────────────────────
        // 2. Add extra employees (trainees) for reskill scenarios
        // ──────────────────────────────────────────────────────────────────────
        $employeeData = [
            ['name' => 'Rico Vargas',     'email' => 'rico.vargas@ojt.com',    'dept' => $itDeptId,  'emp_id' => 'EMP-IT-010'],
            ['name' => 'Lena Soriano',    'email' => 'lena.soriano@ojt.com',   'dept' => $itDeptId,  'emp_id' => 'EMP-IT-011'],
            ['name' => 'Dante Cruz',      'email' => 'dante.cruz@ojt.com',     'dept' => $itDeptId,  'emp_id' => 'EMP-IT-012'],
            ['name' => 'Mila Ferrer',     'email' => 'mila.ferrer@ojt.com',    'dept' => $itDeptId,  'emp_id' => 'EMP-IT-013'],
            ['name' => 'Troy Navarro',    'email' => 'troy.navarro@ojt.com',   'dept' => $hrDeptId,  'emp_id' => 'EMP-HR-010'],
            ['name' => 'Claire Santos',   'email' => 'claire.santos@ojt.com',  'dept' => $hrDeptId,  'emp_id' => 'EMP-HR-011'],
            ['name' => 'Jose Dela Torre', 'email' => 'jose.delatorre@ojt.com', 'dept' => $opsDeptId, 'emp_id' => 'EMP-OPS-010'],
            ['name' => 'Nina Ramos',      'email' => 'nina.ramos@ojt.com',     'dept' => $opsDeptId, 'emp_id' => 'EMP-OPS-011'],
        ];

        $employees = [];
        foreach ($employeeData as $e) {
            $existing = DB::table('users')->where('email', $e['email'])->first();
            if ($existing) {
                $employees[] = $existing->id;
            } else {
                $employees[] = DB::table('users')->insertGetId([
                    'employee_id'   => $e['emp_id'],
                    'name'          => $e['name'],
                    'email'         => $e['email'],
                    'password'      => Hash::make('Employee@123'),
                    'role'          => 'user',
                    'department_id' => $e['dept'],
                    'is_active'     => 1,
                    'created_at'    => $now,
                    'updated_at'    => $now,
                ]);
            }
        }

        [$eRicoId, $eLenaId, $eDanteId, $eMilaId, $eTroyId, $eClairId, $eJoseId, $eNinaId] = $employees;

        // ──────────────────────────────────────────────────────────────────────
        // 3. Create Reskill / Upskill Training Programs (is_reskill = true)
        // ──────────────────────────────────────────────────────────────────────
        $reskillProg1Id = DB::table('programs')->insertGetId([
            'title'         => 'Advanced PHP & Laravel Reskill Program',
            'description'   => 'Reskill program for IT employees with identified gaps in backend development skills.',
            'department_id' => $itDeptId,
            'trainer_id'    => $trainer1Id,
            'start_date'    => Carbon::now()->addDays(5)->toDateString(),
            'end_date'      => Carbon::now()->addDays(35)->toDateString(),
            'total_hours'   => 80.00,
            'status'        => 'active',
            'is_reskill'    => true,
            'approved_by'   => $managerId,
            'approved_at'   => Carbon::now()->subDays(2),
            'created_by'    => $trainer1Id,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $reskillProg2Id = DB::table('programs')->insertGetId([
            'title'         => 'Network Security Upskill Program',
            'description'   => 'Upskill program covering firewall management, VPN, and cybersecurity practices.',
            'department_id' => $itDeptId,
            'trainer_id'    => $trainer1Id,
            'start_date'    => Carbon::now()->addDays(10)->toDateString(),
            'end_date'      => Carbon::now()->addDays(45)->toDateString(),
            'total_hours'   => 60.00,
            'status'        => 'active',
            'is_reskill'    => true,
            'approved_by'   => $managerId,
            'approved_at'   => Carbon::now()->subDays(1),
            'created_by'    => $adminId,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $reskillProg3Id = DB::table('programs')->insertGetId([
            'title'         => 'HR Payroll System Reskill',
            'description'   => 'Reskill program for HR employees transitioning to the new automated payroll system.',
            'department_id' => $hrDeptId,
            'trainer_id'    => $trainer2Id,
            'start_date'    => Carbon::now()->subDays(5)->toDateString(),
            'end_date'      => Carbon::now()->addDays(25)->toDateString(),
            'total_hours'   => 40.00,
            'status'        => 'active',
            'is_reskill'    => true,
            'approved_by'   => $managerId,
            'approved_at'   => Carbon::now()->subDays(7),
            'created_by'    => $trainer2Id,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        // ──────────────────────────────────────────────────────────────────────
        // 4. SKILL MATRIX A — Status: "sent_to_manager" (awaiting manager review)
        //    Department: IT | Scenario: Backend skills gap
        // ──────────────────────────────────────────────────────────────────────
        $matrixAId = DB::table('skill_matrices')->insertGetId([
            'department_id'            => $itDeptId,
            'trainer_id'               => $trainer1Id,
            'title'                    => 'IT Dept - Q1 Backend Skills Assessment',
            'description'              => 'Quarterly skill matrix for IT backend developers. Identifies PHP, Laravel, and database skill gaps.',
            'status'                   => 'sent_to_manager',
            'current_reviewer_role'    => 'manager',
            'manager_id'               => null,
            'manager_remarks'          => null,
            'admin_id'                 => null,
            'admin_remarks'            => null,
            'framework_notes'          => null,
            'gap_analysis_completed_at'=> Carbon::now()->subDays(3),
            'training_scheduled_at'    => null,
            'completed_at'             => null,
            'created_at'               => Carbon::now()->subDays(14),
            'updated_at'               => Carbon::now()->subDays(1),
        ]);

        // skill_category, skill_name, self_rating, trainer_rating, required_rating, user_id
        $skillsIT = [
            ['Backend Dev', 'PHP Core Fundamentals',   3, 3, 4, $eRicoId],
            ['Backend Dev', 'Laravel Framework',        2, 2, 4, $eRicoId],   // GAP
            ['Database',    'MySQL Query Optimization', 3, 3, 4, $eRicoId],   // GAP
            ['Backend Dev', 'REST API Design',          2, 2, 4, $eRicoId],   // GAP
            ['Backend Dev', 'PHP Core Fundamentals',   4, 4, 4, $eLenaId],
            ['Backend Dev', 'Laravel Framework',        3, 3, 4, $eLenaId],   // GAP
            ['Database',    'MySQL Query Optimization', 4, 4, 4, $eLenaId],
            ['Backend Dev', 'REST API Design',          3, 3, 4, $eLenaId],   // GAP
            ['Security',    'Input Validation',         2, 2, 3, $eDanteId],  // GAP
            ['Security',    'JWT Authentication',       1, 1, 3, $eDanteId],  // GAP
            ['Backend Dev', 'PHP Core Fundamentals',   5, 5, 4, $eDanteId],
            ['Backend Dev', 'Laravel Framework',        4, 4, 4, $eDanteId],
        ];

        foreach ($skillsIT as $s) {
            $gap = ($s[4] - $s[3]) > 0;
            DB::table('skill_matrix_items')->insertGetId([
                'skill_matrix_id' => $matrixAId,
                'user_id'         => $s[5],
                'skill_category'  => $s[0],
                'skill_name'      => $s[1],
                'self_rating'     => $s[2],
                'trainer_rating'  => $s[3],
                'required_rating' => $s[4],
                'is_gap_flagged'  => $gap,
                'remarks'         => $gap ? 'Below required proficiency. Reskill recommended.' : null,
                'created_at'      => Carbon::now()->subDays(12),
                'updated_at'      => Carbon::now()->subDays(3),
            ]);
        }

        // ──────────────────────────────────────────────────────────────────────
        // 5. SKILL MATRIX B — Status: "admin_approved" (reskill scheduling phase)
        //    Department: IT | Scenario: Network & Security gaps
        // ──────────────────────────────────────────────────────────────────────
        $matrixBId = DB::table('skill_matrices')->insertGetId([
            'department_id'            => $itDeptId,
            'trainer_id'               => $trainer1Id,
            'title'                    => 'IT Dept - Network & Security Skills Matrix',
            'description'              => 'Skill gap analysis for network infrastructure and cybersecurity competencies.',
            'status'                   => 'admin_approved',
            'current_reviewer_role'    => 'admin',
            'manager_id'               => $managerId,
            'admin_id'                 => $adminId,
            'manager_remarks'          => 'Reviewed and validated the gap areas. Security skills are critically below required level. Recommend urgent upskill training.',
            'admin_remarks'            => 'Approved. Coordinate with training department to schedule reskill programs within 2 weeks.',
            'framework_notes'          => null,
            'gap_analysis_completed_at'=> Carbon::now()->subDays(10),
            'training_scheduled_at'    => null,
            'completed_at'             => null,
            'created_at'               => Carbon::now()->subDays(25),
            'updated_at'               => Carbon::now()->subDays(2),
        ]);

        $securitySkills = [
            ['Network',   'Firewall Configuration',      2, 2, 4, $eRicoId],  // GAP
            ['Network',   'VPN Setup & Management',      1, 1, 3, $eRicoId],  // GAP
            ['Security',  'Penetration Testing Basics',  1, 1, 3, $eMilaId],  // GAP
            ['Security',  'Incident Response',           2, 2, 4, $eMilaId],  // GAP
            ['Network',   'Firewall Configuration',      3, 3, 4, $eMilaId],  // GAP
            ['Network',   'TCP/IP Fundamentals',         4, 4, 4, $eDanteId],
            ['Security',  'SSL/TLS Implementation',      2, 2, 4, $eDanteId], // GAP
        ];

        foreach ($securitySkills as $s) {
            $gap = ($s[4] - $s[3]) > 0;
            DB::table('skill_matrix_items')->insertGetId([
                'skill_matrix_id' => $matrixBId,
                'user_id'         => $s[5],
                'skill_category'  => $s[0],
                'skill_name'      => $s[1],
                'self_rating'     => $s[2],
                'trainer_rating'  => $s[3],
                'required_rating' => $s[4],
                'is_gap_flagged'  => $gap,
                'remarks'         => $gap ? 'Skill gap identified. Upskill training needed.' : 'Meets or exceeds requirement.',
                'created_at'      => Carbon::now()->subDays(22),
                'updated_at'      => Carbon::now()->subDays(8),
            ]);
        }

        // ──────────────────────────────────────────────────────────────────────
        // 6. SKILL MATRIX C — Status: "completed" (full cycle done)
        //    Department: HR | Scenario: Payroll system upskill — DONE
        // ──────────────────────────────────────────────────────────────────────
        $matrixCId = DB::table('skill_matrices')->insertGetId([
            'department_id'            => $hrDeptId,
            'trainer_id'               => $trainer2Id,
            'title'                    => 'HR Dept - Payroll System Transition Skills Matrix',
            'description'              => 'Skills matrix created during migration from manual to automated payroll processing.',
            'status'                   => 'completed',
            'current_reviewer_role'    => 'admin',
            'manager_id'               => $managerId,
            'admin_id'                 => $adminId,
            'manager_remarks'          => 'Payroll skill gaps are significant. This is a priority reskill before system go-live.',
            'admin_remarks'            => 'Approved. HR payroll reskill must be completed before Q2 cutoff.',
            'framework_notes'          => 'Training framework: 40 hours of blended learning (20hrs classroom + 20hrs hands-on). All employees must achieve rating of 4 before system launch.',
            'gap_analysis_completed_at'=> Carbon::now()->subDays(40),
            'training_scheduled_at'    => Carbon::now()->subDays(30),
            'completed_at'             => Carbon::now()->subDays(5),
            'created_at'               => Carbon::now()->subDays(55),
            'updated_at'               => Carbon::now()->subDays(5),
        ]);

        $payrollSkills = [
            ['Payroll',    'Payroll Computation Basics',           4, 4, 4, $eTroyId],
            ['Payroll',    'Automated Payroll Software',           1, 1, 4, $eTroyId],  // GAP
            ['Payroll',    'Tax & Deduction Management',           2, 2, 4, $eTroyId],  // GAP
            ['Compliance', 'Labor Law Basics',                     3, 3, 3, $eTroyId],
            ['Payroll',    'Payroll Computation Basics',           3, 3, 4, $eClairId], // GAP
            ['Payroll',    'Automated Payroll Software',           2, 2, 4, $eClairId], // GAP
            ['Payroll',    'Tax & Deduction Management',           4, 4, 4, $eClairId],
            ['Compliance', 'SSS/PhilHealth/Pag-IBIG Contributions',2, 2, 4, $eClairId], // GAP
        ];

        foreach ($payrollSkills as $s) {
            $gap = ($s[4] - $s[3]) > 0;
            DB::table('skill_matrix_items')->insertGetId([
                'skill_matrix_id' => $matrixCId,
                'user_id'         => $s[5],
                'skill_category'  => $s[0],
                'skill_name'      => $s[1],
                'self_rating'     => $s[2],
                'trainer_rating'  => $s[3],
                'required_rating' => $s[4],
                'is_gap_flagged'  => $gap,
                'remarks'         => $gap ? 'Gap resolved after reskill training.' : 'Meets requirement.',
                'created_at'      => Carbon::now()->subDays(50),
                'updated_at'      => Carbon::now()->subDays(5),
            ]);
        }

        DB::table('programs')->where('id', $reskillProg3Id)->update(['skill_matrix_id' => $matrixCId]);

        // ──────────────────────────────────────────────────────────────────────
        // 7. SKILL MATRIX D — Status: "draft" (just started, trainer working on it)
        //    Department: OPS | Scenario: New matrix just created
        // ──────────────────────────────────────────────────────────────────────
        $matrixDId = DB::table('skill_matrices')->insertGetId([
            'department_id'            => $opsDeptId,
            'trainer_id'               => $trainer1Id,
            'title'                    => 'OPS Dept - Q2 Operational Skills Matrix',
            'description'              => 'Draft skill matrix for operations team. Covers machine handling, safety, and quality control.',
            'status'                   => 'draft',
            'current_reviewer_role'    => 'trainer',
            'manager_id'               => null,
            'admin_id'                 => null,
            'manager_remarks'          => null,
            'admin_remarks'            => null,
            'framework_notes'          => null,
            'gap_analysis_completed_at'=> null,
            'training_scheduled_at'    => null,
            'completed_at'             => null,
            'created_at'               => Carbon::now()->subDays(2),
            'updated_at'               => Carbon::now()->subDays(1),
        ]);

        $opsSkills = [
            ['Safety',   'PPE Usage & Protocols',       3, 0, 5, $eJoseId],
            ['Safety',   'Emergency Procedures',         4, 0, 5, $eJoseId],
            ['Quality',  'ISO 9001 Awareness',           2, 0, 4, $eJoseId],
            ['Machine',  'Forklift Operation',           3, 0, 4, $eNinaId],
            ['Quality',  'Quality Control Inspection',   2, 0, 4, $eNinaId],
            ['Safety',   'PPE Usage & Protocols',        5, 0, 5, $eNinaId],
        ];

        foreach ($opsSkills as $s) {
            DB::table('skill_matrix_items')->insertGetId([
                'skill_matrix_id' => $matrixDId,
                'user_id'         => $s[5],
                'skill_category'  => $s[0],
                'skill_name'      => $s[1],
                'self_rating'     => $s[2],
                'trainer_rating'  => $s[3], // 0 = not yet rated (draft)
                'required_rating' => $s[4],
                'is_gap_flagged'  => false,  // gap analysis not run yet
                'remarks'         => null,
                'created_at'      => Carbon::now()->subDays(1),
                'updated_at'      => Carbon::now()->subDays(1),
            ]);
        }

        // ──────────────────────────────────────────────────────────────────────
        // 8. RESKILL TRAINING RECORDS — linked to Matrix C (completed cycle)
        //    Shows full lifecycle: scheduled, in_progress, completed, assessed
        // ──────────────────────────────────────────────────────────────────────
        $matrixCGapItems = DB::table('skill_matrix_items')
            ->where('skill_matrix_id', $matrixCId)
            ->where('is_gap_flagged', true)
            ->get();

        $statusCycle = ['assessed', 'completed', 'in_progress', 'scheduled'];
        foreach ($matrixCGapItems as $index => $item) {
            $status = $statusCycle[$index % count($statusCycle)];

            $score       = null;
            $passed      = false;
            $launchedAt  = null;
            $completedAt = null;
            $scheduledAt = Carbon::now()->subDays(25);

            if (in_array($status, ['in_progress', 'completed', 'assessed'])) {
                $launchedAt = Carbon::now()->subDays(20);
            }
            if (in_array($status, ['completed', 'assessed'])) {
                $completedAt = Carbon::now()->subDays(10);
            }
            if ($status === 'assessed') {
                $score  = rand(75, 98);
                $passed = $score >= 75;
            }

            DB::table('reskill_trainings')->insertGetId([
                'skill_matrix_id'      => $matrixCId,
                'skill_matrix_item_id' => $item->id,
                'user_id'              => $item->user_id,
                'program_id'           => $reskillProg3Id,
                'status'               => $status,
                'assessment_score'     => $score,
                'assessment_passed'    => $passed,
                'scheduled_at'         => $scheduledAt,
                'launched_at'          => $launchedAt,
                'completed_at'         => $completedAt,
                'created_at'           => Carbon::now()->subDays(28),
                'updated_at'           => Carbon::now()->subDays($status === 'assessed' ? 10 : 20),
            ]);
        }

        // ──────────────────────────────────────────────────────────────────────
        // 9. RESKILL TRAINING RECORDS — linked to Matrix B (admin_approved)
        //    All "scheduled" — training not yet started
        // ──────────────────────────────────────────────────────────────────────
        $matrixBGapItems = DB::table('skill_matrix_items')
            ->where('skill_matrix_id', $matrixBId)
            ->where('is_gap_flagged', true)
            ->get();

        foreach ($matrixBGapItems as $item) {
            DB::table('reskill_trainings')->insertGetId([
                'skill_matrix_id'      => $matrixBId,
                'skill_matrix_item_id' => $item->id,
                'user_id'              => $item->user_id,
                'program_id'           => $reskillProg2Id,
                'status'               => 'scheduled',
                'assessment_score'     => null,
                'assessment_passed'    => false,
                'scheduled_at'         => Carbon::now()->addDays(10),
                'launched_at'          => null,
                'completed_at'         => null,
                'created_at'           => Carbon::now()->subDays(1),
                'updated_at'           => Carbon::now()->subDays(1),
            ]);
        }

        // Link programs to their skill matrices
        DB::table('programs')->where('id', $reskillProg1Id)->update(['skill_matrix_id' => $matrixAId]);
        DB::table('programs')->where('id', $reskillProg2Id)->update(['skill_matrix_id' => $matrixBId]);

        // ──────────────────────────────────────────────────────────────────────
        // 10. Notifications for reskill workflow events
        // ──────────────────────────────────────────────────────────────────────
        DB::table('notifications')->insert([
            [
                'user_id'    => $managerId,
                'title'      => 'Skill Matrix Pending Review',
                'message'    => 'IT Dept - Q1 Backend Skills Assessment is waiting for your review.',
                'type'       => 'warning',
                'is_read'    => 0,
                'link'       => '/manager/skill-matrix/' . $matrixAId,
                'created_at' => Carbon::now()->subDays(1),
                'updated_at' => Carbon::now()->subDays(1),
            ],
            [
                'user_id'    => $trainer1Id,
                'title'      => 'Skill Matrix Approved by Admin',
                'message'    => 'Network & Security Skills Matrix has been approved. Please schedule reskill programs.',
                'type'       => 'success',
                'is_read'    => 0,
                'link'       => '/trainer/skill-matrix/' . $matrixBId,
                'created_at' => Carbon::now()->subDays(2),
                'updated_at' => Carbon::now()->subDays(2),
            ],
            [
                'user_id'    => $eTroyId,
                'title'      => 'Reskill Training Scheduled',
                'message'    => 'You have been enrolled in the HR Payroll System Reskill program.',
                'type'       => 'info',
                'is_read'    => 1,
                'link'       => '/user/reskill-trainings',
                'created_at' => Carbon::now()->subDays(25),
                'updated_at' => Carbon::now()->subDays(25),
            ],
            [
                'user_id'    => $eClairId,
                'title'      => 'Assessment Passed',
                'message'    => 'Congratulations! You have passed the payroll reskill assessment. Certificate will be issued.',
                'type'       => 'success',
                'is_read'    => 0,
                'link'       => '/user/certificates',
                'created_at' => Carbon::now()->subDays(10),
                'updated_at' => Carbon::now()->subDays(10),
            ],
            [
                'user_id'    => $adminId,
                'title'      => 'Reskill Matrix Completed',
                'message'    => 'HR Payroll System Transition Skills Matrix has been fully completed with reskill outcomes recorded.',
                'type'       => 'success',
                'is_read'    => 1,
                'link'       => '/admin/skill-matrix/' . $matrixCId,
                'created_at' => Carbon::now()->subDays(5),
                'updated_at' => Carbon::now()->subDays(5),
            ],
        ]);

        // ──────────────────────────────────────────────────────────────────────
        // Done — print summary
        // ──────────────────────────────────────────────────────────────────────
        $this->command->info('');
        $this->command->info('Reskill/Upskill dummy data seeded successfully!');
        $this->command->info('');
        $this->command->info('Skill Matrices Created:');
        $this->command->info("  Matrix A (ID: $matrixAId) - IT Backend Skills    -> Status: sent_to_manager");
        $this->command->info("  Matrix B (ID: $matrixBId) - IT Network/Security  -> Status: admin_approved (reskill scheduled)");
        $this->command->info("  Matrix C (ID: $matrixCId) - HR Payroll Reskill   -> Status: completed (full cycle done)");
        $this->command->info("  Matrix D (ID: $matrixDId) - OPS Q2 Skills        -> Status: draft");
        $this->command->info('');
        $this->command->info('Reskill Training Records (Matrix C): assessed, completed, in_progress, scheduled');
        $this->command->info('');
        $this->command->info('New Employee Logins (password: Employee@123):');
        $this->command->info('  rico.vargas@ojt.com  | lena.soriano@ojt.com  | dante.cruz@ojt.com');
        $this->command->info('  mila.ferrer@ojt.com  | troy.navarro@ojt.com  | claire.santos@ojt.com');
        $this->command->info('  jose.delatorre@ojt.com | nina.ramos@ojt.com');
    }
}
