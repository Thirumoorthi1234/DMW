<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Certificate of Completion</title>
    <style>
        @page {
            size: A4 landscape;
            margin: 0;
        }
        html, body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            background-color: #FFFFFF;
            font-family: 'Georgia', 'Times New Roman', Times, serif;
            color: #0F172A;
            text-align: center;
            -webkit-print-color-adjust: exact;
        }
        .cert-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            box-sizing: border-box;
        }
        .cert-border {
            position: absolute;
            top: 40px;
            left: 40px;
            right: 40px;
            bottom: 40px;
            border: 15px solid #0F172A;
            box-sizing: border-box;
        }
        .cert-inner-border {
            position: absolute;
            top: 15px;
            left: 15px;
            right: 15px;
            bottom: 15px;
            border: 4px solid #F97316;
            box-sizing: border-box;
            padding: 20px;
        }
        .cert-logo {
            font-size: 28px;
            font-weight: bold;
            color: #F97316;
            text-transform: uppercase;
            letter-spacing: 4px;
            margin-top: 10px;
            margin-bottom: 5px;
        }
        .cert-logo span {
            color: #0F172A;
        }
        .cert-title {
            font-size: 42px;
            font-weight: 700;
            color: #0F172A;
            margin-top: 15px;
            margin-bottom: 5px;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        .cert-subtitle {
            font-size: 16px;
            color: #64748B;
            letter-spacing: 5px;
            text-transform: uppercase;
            margin-bottom: 15px;
        }
        .cert-presented {
            font-size: 18px;
            font-style: italic;
            color: #64748B;
            margin-bottom: 10px;
        }
        .cert-name {
            font-size: 34px;
            font-weight: bold;
            color: #F97316;
            border-bottom: 2px solid #E2E8F0;
            display: inline-block;
            padding-bottom: 5px;
            margin-bottom: 15px;
            min-width: 400px;
        }
        .cert-text {
            font-size: 16px;
            line-height: 1.6;
            color: #334155;
            margin: 0 auto 20px auto;
            max-width: 650px;
        }
        .cert-text strong {
            color: #0F172A;
        }
        .cert-footer {
            margin-top: 25px;
            width: 100%;
            position: relative;
        }
        .cert-sign {
            display: inline-block;
            width: 200px;
            margin: 0 40px;
            vertical-align: top;
            text-align: center;
        }
        .cert-sign-line {
            border-top: 1px solid #94A3B8;
            margin-top: 30px;
            padding-top: 5px;
            font-size: 14px;
            font-weight: bold;
            color: #0F172A;
            text-transform: uppercase;
        }
        .cert-sign-title {
            font-size: 11px;
            color: #64748B;
            margin-top: 3px;
        }
        .cert-number-box {
            position: absolute;
            bottom: 10px;
            left: 20px;
            font-size: 11px;
            color: #64748B;
            text-align: left;
            font-family: 'Courier New', Courier, monospace;
        }
        .cert-date-box {
            position: absolute;
            bottom: 10px;
            right: 20px;
            font-size: 11px;
            color: #64748B;
            text-align: right;
        }
        .badge {
            width: 80px;
            height: 80px;
            background-color: #F97316;
            border-radius: 50%;
            margin: 0 auto;
            border: 4px double #FFFFFF;
            position: relative;
        }
        .badge-inner {
            border: 2px solid #0F172A;
            width: 72px;
            height: 72px;
            border-radius: 50%;
            color: #FFFFFF;
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            line-height: 72px;
            letter-spacing: 1px;
        }
    </style>
</head>
<body>
    <div class="cert-container">
        <div class="cert-border">
            <div class="cert-inner-border">
                <div class="cert-logo">OJT <span>Application</span></div>
                <div class="badge">
                    <div class="badge-inner">Verified</div>
                </div>
                <div class="cert-title">Certificate of Completion</div>
                <div class="cert-subtitle">On-the-Job Training Program</div>
                
                <div class="cert-presented">This certificate is proudly presented to</div>
                <div class="cert-name">{{ $trainee_name }}</div>
                
                <div class="cert-text">
                    for successfully participating in and completing all the requirements of the On-the-Job Training program titled <strong>"{{ $program_title }}"</strong>, ending on <strong>{{ $completed_at }}</strong>.
                </div>
                
                <div class="cert-footer">
                    <div class="cert-sign">
                        @if(isset($is_signed) && $is_signed)
                            <div style="font-family: 'Brush Script MT', cursive, sans-serif; font-size: 24px; color: #1E3A8A; height: 35px; line-height: 35px;">
                                {{ $manager_name }}
                            </div>
                        @else
                            <div style="height: 35px;"></div>
                        @endif
                        <div class="cert-sign-line">{{ $manager_name }}</div>
                        <div class="cert-sign-title">Department Manager</div>
                    </div>
                    
                    <div class="cert-sign">
                        <div style="font-family: 'Brush Script MT', cursive, sans-serif; font-size: 24px; color: #1E3A8A; height: 35px; line-height: 35px;">
                            {{ $trainer_name }}
                        </div>
                        <div class="cert-sign-line">{{ $trainer_name }}</div>
                        <div class="cert-sign-title">Training Supervisor / Trainer</div>
                    </div>
                </div>
                
                <div class="cert-number-box">
                    Certificate No: {{ $cert_number }}
                </div>
                
                <div class="cert-date-box">
                    Issued on: {{ $issued_date }}
                </div>
            </div>
        </div>
    </div>
</body>
</html>
