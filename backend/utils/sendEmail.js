const nodemailer = require('nodemailer');

// ── Gmail transporter (uses App Password) ──────────────────────
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
};

// ── Shared HTML wrapper ────────────────────────────────────────
const emailWrapper = (headerGradient, emoji, title, subtitle, bodyHtml) => `
<div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:linear-gradient(135deg,${headerGradient});padding:40px 32px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:26px;font-weight:800">${emoji} ${title}</h1>
        <p style="color:rgba(255,255,255,.8);margin:12px 0 0;font-size:15px">${subtitle}</p>
    </div>
    <div style="padding:32px">${bodyHtml}</div>
    <div style="background:#f1f5f9;padding:20px 32px;text-align:center;border-top:1px solid #e2e8f0">
        <p style="color:#94a3b8;font-size:12px;margin:0">© ${new Date().getFullYear()} UG Course Guidance System — Anna University Affiliated</p>
    </div>
</div>`;

// ── Helper: send mail (fails silently so it never blocks main flow) ──
const send = async (to, subject, html) => {
    try {
        const transporter = createTransporter();
        await transporter.sendMail({
            from: `"UG Course Guidance" <${process.env.GMAIL_USER}>`,
            to,
            subject,
            html
        });
        console.log(`✅ Email sent → ${to} | ${subject}`);
    } catch (err) {
        console.error(`❌ Email failed → ${to} | ${err.message}`);
    }
};

// ═══════════════════════════════════════════════════════════════
// 1. WELCOME EMAIL — on student registration
// ═══════════════════════════════════════════════════════════════
const sendWelcomeEmail = (name, email) => {
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Thank you for registering with <strong>UG Course Guidance System</strong>, ${name}! 
            We're excited to help you discover the best undergraduate colleges.
        </p>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin:20px 0">
            <h3 style="color:#4f46e5;margin:0 0 16px;font-size:16px">📋 Your Next Steps</h3>
            <table style="width:100%;border-collapse:collapse">
                <tr><td style="padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9">1️⃣</td>
                    <td style="padding:8px 12px;color:#334155;font-size:14px;border-bottom:1px solid #f1f5f9"><strong>Complete Your Profile</strong> — Add marks, cutoff & community</td></tr>
                <tr><td style="padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9">2️⃣</td>
                    <td style="padding:8px 12px;color:#334155;font-size:14px;border-bottom:1px solid #f1f5f9"><strong>Upload Documents</strong> — Marksheet & community certificate</td></tr>
                <tr><td style="padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9">3️⃣</td>
                    <td style="padding:8px 12px;color:#334155;font-size:14px;border-bottom:1px solid #f1f5f9"><strong>Get Verified</strong> — Admin reviews your documents</td></tr>
                <tr><td style="padding:8px 12px;color:#64748b;font-size:14px">4️⃣</td>
                    <td style="padding:8px 12px;color:#334155;font-size:14px"><strong>Explore Recommendations</strong> — Discover your best-fit colleges</td></tr>
            </table>
        </div>
        <div style="text-align:center;margin:24px 0 0">
            <a href="http://localhost:5174/login" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:14px">Login to Dashboard →</a>
        </div>`;
    send(email, '🎓 Welcome to UG Course Guidance System!',
        emailWrapper('#4f46e5 0%,#7c3aed 100%', '🎓', `Welcome, ${name}!`, 'Your journey to the perfect college starts here.', body));
};

// ═══════════════════════════════════════════════════════════════
// 2. LOGIN NOTIFICATION — on successful login
// ═══════════════════════════════════════════════════════════════
const sendLoginNotification = (name, email) => {
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' });
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Hi <strong>${name}</strong>, we detected a successful login to your UG Course Guidance account.
        </p>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin:20px 0">
            <table style="width:100%;border-collapse:collapse">
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px;width:120px">📧 Account</td>
                    <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:600">${email}</td></tr>
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px;border-top:1px solid #f1f5f9">🕐 Time</td>
                    <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:600;border-top:1px solid #f1f5f9">${now}</td></tr>
            </table>
        </div>
        <p style="color:#94a3b8;font-size:13px;line-height:1.6">
            If this wasn't you, please change your password immediately.
        </p>`;
    send(email, '🔐 Login Alert — UG Course Guidance',
        emailWrapper('#0f172a 0%,#334155 100%', '🔐', 'Login Detected', `Logged in at ${now}`, body));
};

// ═══════════════════════════════════════════════════════════════
// 3. DOCUMENT SUBMISSION — student uploads verification docs
// ═══════════════════════════════════════════════════════════════
const sendDocumentSubmittedEmail = (name, email) => {
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Hi <strong>${name}</strong>, your documents have been successfully uploaded for verification!
        </p>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin:20px 0">
            <div style="display:flex;align-items:center;gap:12px">
                <div style="width:48px;height:48px;border-radius:12px;background:#fef3c7;display:flex;align-items:center;justify-content:center;font-size:24px">⏳</div>
                <div>
                    <p style="margin:0;color:#1e293b;font-weight:700;font-size:15px">Verification in Progress</p>
                    <p style="margin:4px 0 0;color:#64748b;font-size:13px">Our admin team will review your documents shortly. You'll receive an email once the review is complete.</p>
                </div>
            </div>
        </div>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:16px;margin:16px 0">
            <p style="color:#92400e;font-size:13px;margin:0"><strong>📌 Documents submitted:</strong> 12th Marksheet, Community Certificate</p>
        </div>`;
    send(email, '📄 Documents Submitted — Verification Pending',
        emailWrapper('#d97706 0%,#f59e0b 100%', '📄', 'Documents Uploaded!', 'Your verification request is under review.', body));
};

// ═══════════════════════════════════════════════════════════════
// 4. VERIFICATION APPROVED — admin approves student
// ═══════════════════════════════════════════════════════════════
const sendVerificationApprovedEmail = (name, email) => {
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Congratulations <strong>${name}</strong>! 🎉 Your documents have been verified and your account is now fully activated.
        </p>
        <div style="background:#fff;border:1px solid #d1fae5;border-radius:12px;padding:24px;margin:20px 0;text-align:center">
            <div style="width:64px;height:64px;border-radius:50%;background:#d1fae5;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;font-size:32px">✅</div>
            <p style="color:#065f46;font-weight:800;font-size:18px;margin:0">Account Verified!</p>
            <p style="color:#64748b;font-size:14px;margin:8px 0 0">You now have full access to all platform features.</p>
        </div>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px;margin:16px 0">
            <p style="color:#166534;font-size:14px;margin:0"><strong>🎯 What you can do now:</strong></p>
            <ul style="color:#166534;font-size:13px;margin:8px 0 0;padding-left:20px;line-height:2">
                <li>View personalized college recommendations</li>
                <li>Check eligible colleges based on your cutoff</li>
                <li>Compare colleges side by side</li>
                <li>Apply for admissions directly</li>
            </ul>
        </div>
        <div style="text-align:center;margin:24px 0 0">
            <a href="http://localhost:5174/student/recommendations" style="display:inline-block;background:#059669;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:14px">Explore Recommendations →</a>
        </div>`;
    send(email, '✅ Verification Approved — You\'re All Set!',
        emailWrapper('#059669 0%,#10b981 100%', '✅', 'Verification Approved!', `Congratulations ${name}, your account is fully active.`, body));
};

// ═══════════════════════════════════════════════════════════════
// 5. VERIFICATION REJECTED — admin rejects student
// ═══════════════════════════════════════════════════════════════
const sendVerificationRejectedEmail = (name, email, reason) => {
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Hi <strong>${name}</strong>, unfortunately your verification has been <strong style="color:#dc2626">rejected</strong> by our admin team.
        </p>
        <div style="background:#fff;border:1px solid #fecaca;border-radius:12px;padding:24px;margin:20px 0">
            <p style="color:#991b1b;font-weight:700;font-size:15px;margin:0 0 8px">❌ Rejection Reason</p>
            <div style="background:#fef2f2;border-radius:8px;padding:16px;border-left:4px solid #ef4444">
                <p style="color:#7f1d1d;font-size:14px;margin:0;line-height:1.6">${reason || 'Documents mismatch or incomplete information.'}</p>
            </div>
        </div>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:16px;margin:16px 0">
            <p style="color:#92400e;font-size:14px;margin:0"><strong>📌 What to do next:</strong></p>
            <ol style="color:#92400e;font-size:13px;margin:8px 0 0;padding-left:20px;line-height:2">
                <li>Review the rejection reason above</li>
                <li>Re-upload correct documents from your dashboard</li>
                <li>Wait for admin re-verification</li>
            </ol>
        </div>
        <div style="text-align:center;margin:24px 0 0">
            <a href="http://localhost:5174/student" style="display:inline-block;background:#dc2626;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:14px">Re-upload Documents →</a>
        </div>`;
    send(email, '❌ Verification Rejected — Action Required',
        emailWrapper('#dc2626 0%,#ef4444 100%', '❌', 'Verification Rejected', 'Please review and re-submit your documents.', body));
};

// ═══════════════════════════════════════════════════════════════
// 6. RECOMMENDATIONS EMAIL — when student views recommendations
// ═══════════════════════════════════════════════════════════════
const sendRecommendationEmail = (name, email, recommendations) => {
    const top = recommendations.slice(0, 10);
    const collegeRows = top.map((item, idx) => {
        const college = item.course?.collegeId;
        const matchColor = item.matchPercent >= 80 ? '#10b981' : item.matchPercent >= 60 ? '#f59e0b' : '#ef4444';
        return `
        <tr style="border-bottom:1px solid #f1f5f9">
            <td style="padding:12px 8px;text-align:center;font-weight:700;color:#6366f1;font-size:14px">${idx + 1}</td>
            <td style="padding:12px 8px">
                <strong style="color:#1e293b;font-size:13px">${college?.collegeName || 'N/A'}</strong><br>
                <span style="color:#94a3b8;font-size:11px">${college?.location || ''}, ${college?.district || ''}</span>
            </td>
            <td style="padding:12px 8px;text-align:center;color:#475569;font-size:12px">${item.course?.courseName || ''}</td>
            <td style="padding:12px 8px;text-align:center">
                <span style="padding:4px 10px;border-radius:999px;font-weight:700;font-size:12px;color:${matchColor};background:${matchColor}15">${item.matchPercent}%</span>
            </td>
            <td style="padding:12px 8px;text-align:center;font-size:12px;color:#475569">${item.riskLevel}</td>
        </tr>`;
    }).join('');

    const body = `
        <div style="display:flex;gap:12px;margin-bottom:24px">
            <div style="flex:1;text-align:center;padding:16px;background:#fff;border-radius:12px;border:1px solid #e2e8f0">
                <div style="font-size:28px;font-weight:800;color:#0d9488">${recommendations.length}</div>
                <div style="font-size:11px;color:#64748b;margin-top:4px">Total Matches</div>
            </div>
            <div style="flex:1;text-align:center;padding:16px;background:#fff;border-radius:12px;border:1px solid #e2e8f0">
                <div style="font-size:28px;font-weight:800;color:#f59e0b">${recommendations.filter(r => r.matchPercent >= 80).length}</div>
                <div style="font-size:11px;color:#64748b;margin-top:4px">High Match</div>
            </div>
            <div style="flex:1;text-align:center;padding:16px;background:#fff;border-radius:12px;border:1px solid #e2e8f0">
                <div style="font-size:28px;font-weight:800;color:#10b981">${recommendations.filter(r => r.riskLevel === 'Safe').length}</div>
                <div style="font-size:11px;color:#64748b;margin-top:4px">Safe Picks</div>
            </div>
        </div>
        <h3 style="color:#1e293b;margin:0 0 12px;font-size:15px">🏆 Top ${top.length} Recommended Colleges</h3>
        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
            <thead><tr style="background:#f1f5f9">
                <th style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase">#</th>
                <th style="padding:10px 8px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase">College</th>
                <th style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase">Course</th>
                <th style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase">Match</th>
                <th style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase">Risk</th>
            </tr></thead>
            <tbody>${collegeRows}</tbody>
        </table>
        <div style="text-align:center;margin:24px 0 0">
            <a href="http://localhost:5174/student/recommendations" style="display:inline-block;background:#0d9488;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:14px">View Full Recommendations →</a>
        </div>`;
    send(email, '🏫 Your Personalized College Recommendations Are Ready!',
        emailWrapper('#0d9488 0%,#14b8a6 100%', '🏫', 'Your Top College Matches', `Hi ${name}, here are your personalized recommendations!`, body));
};

// ═══════════════════════════════════════════════════════════════
// 7. APPLICATION SUBMITTED — student applies for admission
// ═══════════════════════════════════════════════════════════════
const sendApplicationEmail = (name, email, collegeName, courseName, applicationId) => {
    const body = `
        <p style="color:#334155;font-size:15px;line-height:1.7">
            Hi <strong>${name}</strong>, your application has been successfully submitted! 🎉
        </p>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin:20px 0">
            <h3 style="color:#6366f1;margin:0 0 16px;font-size:16px">📋 Application Details</h3>
            <table style="width:100%;border-collapse:collapse">
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px;width:140px;border-bottom:1px solid #f1f5f9">Application ID</td>
                    <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:700;border-bottom:1px solid #f1f5f9">${applicationId}</td></tr>
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9">College</td>
                    <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9">${collegeName}</td></tr>
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9">Course</td>
                    <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9">${courseName}</td></tr>
                <tr><td style="padding:10px 0;color:#64748b;font-size:14px">Status</td>
                    <td style="padding:10px 0"><span style="display:inline-block;background:#fef3c7;color:#92400e;padding:4px 14px;border-radius:999px;font-size:13px;font-weight:700">⏳ Pending Review</span></td></tr>
            </table>
        </div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px;margin:16px 0">
            <p style="color:#1e40af;font-size:13px;margin:0">
                <strong>ℹ️ What happens next?</strong><br>
                The college admission team will review your application. You'll receive an email once a decision is made.
            </p>
        </div>
        <div style="text-align:center;margin:24px 0 0">
            <a href="http://localhost:5174/student/applications" style="display:inline-block;background:#6366f1;color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:14px">Track Your Applications →</a>
        </div>`;
    send(email, `📨 Application Submitted — ${collegeName}`,
        emailWrapper('#6366f1 0%,#8b5cf6 100%', '📨', 'Application Submitted!', `You applied to ${collegeName}`, body));
};

module.exports = {
    sendWelcomeEmail,
    sendLoginNotification,
    sendDocumentSubmittedEmail,
    sendVerificationApprovedEmail,
    sendVerificationRejectedEmail,
    sendRecommendationEmail,
    sendApplicationEmail
};
