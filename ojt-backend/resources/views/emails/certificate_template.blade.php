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
            background-color: #FAF8F5;
            font-family: 'Times New Roman', Times, Georgia, serif;
            color: #1E293B;
            -webkit-print-color-adjust: exact;
        }
        
        /* Background decorative elements */
        .cert-bg {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: #FAF8F5;
            background: linear-gradient(135deg, #FCFBF9 0%, #F5F0E6 100%);
            overflow: hidden;
        }
        
        /* Subtle watermark text in the background */
        .watermark {
            position: absolute;
            top: 38%;
            left: 0;
            width: 100%;
            font-size: 75px;
            font-weight: bold;
            color: #D4AF37;
            opacity: 0.04;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            letter-spacing: 20px;
            text-transform: uppercase;
            pointer-events: none;
            text-align: center;
        }

        /* Borders */
        .border-outer {
            position: absolute;
            top: 30px;
            left: 30px;
            right: 30px;
            bottom: 30px;
            border: 2px solid #0F172A;
        }
        .border-middle {
            position: absolute;
            top: 36px;
            left: 36px;
            right: 36px;
            bottom: 36px;
            border: 1px solid #D4AF37;
        }
        .border-inner {
            position: absolute;
            top: 50px;
            left: 50px;
            right: 50px;
            bottom: 50px;
            border: 1px solid #E2E8F0;
        }

        /* Corner Ornaments */
        .corner {
            position: absolute;
            width: 25px;
            height: 25px;
            border-color: #D4AF37;
            border-style: solid;
            border-width: 0;
        }
        .corner-tl { top: 44px; left: 44px; border-top-width: 3px; border-left-width: 3px; }
        .corner-tr { top: 44px; right: 44px; border-top-width: 3px; border-right-width: 3px; }
        .corner-bl { bottom: 44px; left: 44px; border-bottom-width: 3px; border-left-width: 3px; }
        .corner-br { bottom: 44px; right: 44px; border-bottom-width: 3px; border-right-width: 3px; }

        /* Main Content Container */
        .content {
            position: absolute;
            top: 165px;
            left: 60px;
            right: 60px;
            bottom: 210px;
            padding: 10px 40px;
            text-align: center;
        }

        /* DMW Logo – centered at top */
        .dmw-logo {
            position: absolute;
            top: 50px;
            left: 50%;
            margin-left: -40px;
            width: 80px;
            height: 80px;
        }

        /* Powered By – bottom-right corner */
        .powered-by {
            position: absolute;
            bottom: 58px;
            right: 82px;
            text-align: right;
        }
        .powered-by-label {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 7px;
            color: #94A3B8;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 2px;
        }
        .powered-by img {
            height: 18px;
            opacity: 0.65;
        }

        /* Logo / Header */
        .header-logo {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 15px;
            font-weight: 700;
            color: #0F172A;
            letter-spacing: 6px;
            text-transform: uppercase;
            margin-bottom: 32px;
        }
        .header-logo span {
            color: #D4AF37;
        }

        /* Main Titles */
        .cert-title {
            font-size: 38px;
            font-weight: bold;
            color: #0F172A;
            letter-spacing: 3px;
            text-transform: uppercase;
            margin-bottom: 8px;
        }
        .cert-subtitle {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 11px;
            font-weight: 600;
            color: #D4AF37;
            letter-spacing: 5px;
            text-transform: uppercase;
            margin-bottom: 35px;
        }

        /* Presented To */
        .presented-to {
            font-size: 17px;
            font-style: italic;
            color: #64748B;
            margin-bottom: 18px;
        }

        /* Trainee Name */
        .trainee-name {
            font-size: 40px;
            font-weight: bold;
            color: #0F172A;
            margin-bottom: 22px;
            border-bottom: 1px double #D4AF37;
            display: inline-block;
            padding: 0 45px 8px 45px;
            font-family: Georgia, serif;
        }

        /* Description text */
        .cert-text {
            font-size: 14.5px;
            line-height: 1.7;
            color: #334155;
            max-width: 620px;
            margin: 0 auto 35px auto;
        }
        .cert-text strong {
            color: #0F172A;
            font-weight: bold;
        }

        /* Signatures and Seal Layout */
        .footer-layout {
            position: absolute;
            bottom: 85px; /* Shifted up relative to page bottom to sit inside borders */
            left: 80px;   /* Inline alignment inside inner border */
            right: 80px;
            height: 100px;
        }
        
        .sig-block {
            position: absolute;
            width: 220px;
            text-align: center;
        }
        .sig-block-left {
            left: 0px;
        }
        .sig-block-right {
            right: 0px;
        }
        
        .signature-image {
            font-family: 'Brush Script MT', cursive, Georgia, serif;
            font-size: 20px;
            color: #1E3A8A;
            height: 40px;
            line-height: 40px;
            margin-bottom: 2px;
            white-space: nowrap;
        }
        
        .sig-line {
            border-top: 1px solid #94A3B8;
            padding-top: 5px;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 11px;
            font-weight: 700;
            color: #0F172A;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .sig-title {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 9px;
            color: #64748B;
            margin-top: 2px;
        }

        /* Official Gold Seal Badge */
        .seal-container {
            position: absolute;
            left: 50%;
            margin-left: -50px;
            bottom: -15px; /* Keeps bottom of seal at 70px from page bottom (safely inside inner border which is 50px) */
            width: 100px;
            height: 100px;
        }
        .seal {
            width: 90px;
            height: 90px;
            background: linear-gradient(135deg, #F3E5AB 0%, #D4AF37 50%, #AA771C 100%);
            border-radius: 50%;
            border: 2px solid #FFFFFF;
            box-shadow: 0 0 10px rgba(0,0,0,0.15);
            position: relative;
            text-align: center;
        }
        .seal-inner {
            position: absolute;
            top: 4px;
            left: 4px;
            right: 4px;
            bottom: 4px;
            border: 1px dashed #FFFFFF;
            border-radius: 50%;
            text-align: center;
        }
        .seal-text {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 7px;
            font-weight: 800;
            color: #4A3B07;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            margin-top: 22px;
            line-height: 1.2;
        }
        .seal-star {
            color: #4A3B07;
            font-size: 10px;
            margin-top: 2px;
            font-weight: bold;
        }

        /* Meta Data (Cert No / Date) */
        .meta-data {
            position: absolute;
            bottom: 58px; /* Positioned relative to page bottom */
            left: 100px;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 9px;
            color: #94A3B8;
        }
        .meta-cert {
            display: inline-block;
        }
    </style>
</head>
<body>
    <div class="cert-bg">
        <div class="watermark">DMW OJT</div>
        <div class="border-outer"></div>
        <div class="border-middle"></div>
        <div class="border-inner"></div>

        <div class="corner corner-tl"></div>
        <div class="corner corner-tr"></div>
        <div class="corner corner-bl"></div>
        <div class="corner corner-br"></div>

        {{-- DMW Logo top-left --}}
        <img class="dmw-logo" src="{{ 'file://' . public_path('images/dmw_logo.svg') }}" alt="DMW" />

        {{-- Powered By bottom-right --}}
        <div class="powered-by">
            <div class="powered-by-label">Powered by</div>
            <img src="{{ 'file://' . public_path('images/logo_big.svg') }}" alt="OJT Portal" />
        </div>

        <div class="content">
            <div class="header-logo">DMW &nbsp;<span>OJT</span></div>
            
            <div class="cert-title">Certificate of Completion</div>
            <div class="cert-subtitle">On-the-Job Training Program</div>
            
            <div class="presented-to">This certificate is proudly presented to</div>
            
            <div class="trainee-name">{{ $trainee_name }}</div>
            
            <div class="cert-text">
                for successfully participating in and completing all the requirements of the On-the-Job Training program titled <strong>"{{ $program_title }}"</strong>, ending on <strong>{{ $completed_at }}</strong>.
            </div>
        </div>

        <!-- Moved outside .content to ensure absolute page-level coordinates are respected in Dompdf -->
        <div class="footer-layout">
            <div class="sig-block sig-block-left">
                <div class="signature-image">
                    @if(isset($is_signed) && $is_signed)
                        {{ $manager_name }}
                    @else
                        &nbsp;
                    @endif
                </div>
                <div class="sig-line">{{ $manager_name }}</div>
                <div class="sig-title">Department Manager</div>
            </div>
            
            <div class="seal-container">
                <div class="seal">
                    <div class="seal-inner">
                        <div class="seal-text">DMW OJT<br>VERIFIED</div>
                        <div class="seal-star">* * *</div>
                    </div>
                </div>
            </div>
            
            <div class="sig-block sig-block-right">
                <div class="signature-image">
                    {{ $trainer_name }}
                </div>
                <div class="sig-line">{{ $trainer_name }}</div>
                <div class="sig-title">Training Supervisor / Trainer</div>
            </div>
        </div>

        <div class="meta-data">
            <div class="meta-cert">Certificate No: {{ $cert_number }} &nbsp;&nbsp;|&nbsp;&nbsp; Issued on: {{ $issued_date }}</div>
        </div>
    </div>
</body>
</html>
