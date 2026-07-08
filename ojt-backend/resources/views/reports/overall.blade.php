<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Overall OJT System Report</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #0F172A;
            margin: 0;
            padding: 20px;
            font-size: 14px;
        }
        .header {
            border-bottom: 3px solid #F97316;
            padding-bottom: 20px;
            margin-bottom: 20px;
        }
        .title {
            font-size: 26px;
            font-weight: bold;
            color: #0F172A;
            text-transform: uppercase;
        }
        .subtitle {
            font-size: 14px;
            color: #64748B;
            margin-top: 5px;
        }
        .metadata {
            margin-top: 10px;
            font-size: 12px;
            color: #64748B;
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #F97316;
            margin-top: 30px;
            margin-bottom: 15px;
            text-transform: uppercase;
            border-bottom: 1px solid #E2E8F0;
            padding-bottom: 5px;
        }
        .stats-grid {
            margin-bottom: 20px;
            width: 100%;
        }
        .stats-cell {
            background-color: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 6px;
            padding: 15px;
            text-align: center;
            width: 23%;
            display: inline-block;
            margin-right: 1.5%;
            margin-bottom: 15px;
            box-sizing: border-box;
        }
        .stats-num {
            font-size: 22px;
            font-weight: bold;
            color: #F97316;
        }
        .stats-label {
            font-size: 11px;
            color: #64748B;
            text-transform: uppercase;
            margin-top: 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 12px;
        }
        th {
            background-color: #0F172A;
            color: #FFFFFF;
            font-weight: bold;
            text-align: left;
            padding: 10px;
            text-transform: uppercase;
        }
        td {
            padding: 10px;
            border-bottom: 1px solid #E2E8F0;
        }
        tr:nth-child(even) {
            background-color: #F8FAFC;
        }
        .status-badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .badge-active {
            background-color: #DCFCE7;
            color: #166534;
        }
        .badge-draft {
            background-color: #F1F5F9;
            color: #475569;
        }
        .badge-pending {
            background-color: #FEF3C7;
            color: #92400E;
        }
        .footer {
            margin-top: 50px;
            border-top: 1px solid #E2E8F0;
            padding-top: 15px;
            font-size: 11px;
            color: #94A3B8;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">{{ $title }}</div>
        <div class="subtitle">System-Wide Performance & Activity Summary</div>
        <div class="metadata">
            Generated on: {{ $generated_at }} <br>
            Reporting Period: {{ $from_date }} to {{ $to_date }}
        </div>
    </div>

    <div class="section-title">Key Performance Indicators</div>
    
    <div class="stats-grid">
        <div class="stats-cell">
            <div class="stats-num">{{ $total_users }}</div>
            <div class="stats-label">Total Registered Users</div>
        </div>
        <div class="stats-cell">
            <div class="stats-num">{{ $active_programs }}</div>
            <div class="stats-label">Active OJT Programs</div>
        </div>
        <div class="stats-cell">
            <div class="stats-num">{{ $total_enrollments }}</div>
            <div class="stats-label">Total Enrollments</div>
        </div>
        <div class="stats-cell">
            <div class="stats-num">{{ $avg_completion }}%</div>
            <div class="stats-label">Average Progress</div>
        </div>
    </div>

    <div class="section-title">Program Directory & Performance Metrics</div>
    
    <table>
        <thead>
            <tr>
                <th style="width: 30%;">Program Title</th>
                <th style="width: 20%;">Department</th>
                <th style="width: 20%;">Trainer / Supervisor</th>
                <th style="width: 10%;">Trainees</th>
                <th style="width: 10%;">Start Date</th>
                <th style="width: 10%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($programs as $p)
                <tr>
                    <td><strong>{{ $p->title }}</strong></td>
                    <td>{{ $p->department ? $p->department->name : 'N/A' }}</td>
                    <td>{{ $p->trainer ? $p->trainer->name : 'N/A' }}</td>
                    <td style="text-align: center;">{{ $p->enrollments_count }}</td>
                    <td>{{ $p->start_date }}</td>
                    <td>
                        @if($p->status == 'active')
                            <span class="status-badge badge-active">Active</span>
                        @elseif($p->status == 'draft')
                            <span class="status-badge badge-draft">Draft</span>
                        @else
                            <span class="status-badge badge-pending">{{ $p->status }}</span>
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        This document is an automatically generated system report from the OJT Web Application. &copy; {{ date('Y') }} OJT System. All rights reserved.
    </div>
</body>
</html>
