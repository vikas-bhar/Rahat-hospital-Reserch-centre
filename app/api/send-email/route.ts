import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function escapeHtml(unsafe: unknown): string {
  if (unsafe == null) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let { to, subject, patientName, age, gender, doctorName, date, timeSlot, status, specialty } = body;

    // Input sanitization & validation
    if (!to || typeof to !== 'string' || !EMAIL_REGEX.test(to.trim()) || to.length > 254) {
      return NextResponse.json({ success: false, error: 'A valid recipient email is required.' }, { status: 400 });
    }

    // Limit input string lengths to prevent payload DOS
    const safeTo = to.trim().toLowerCase();
    const safePatientName = escapeHtml((patientName || 'Valued Patient').toString().slice(0, 100));
    const safeDoctorName = escapeHtml((doctorName || 'Consultant Specialist').toString().slice(0, 100));
    const safeSpecialty = escapeHtml((specialty || 'General OPD Consultation').toString().slice(0, 100));
    const safeDate = escapeHtml((date || 'Scheduled Date').toString().slice(0, 50));
    const safeTimeSlot = escapeHtml((timeSlot || 'Scheduled Slot').toString().slice(0, 50));
    const safeStatus = (status === 'Confirmed' ? 'Confirmed' : status === 'Declined' ? 'Declined' : 'Pending');
    const safeAge = age ? escapeHtml(age.toString().slice(0, 5)) : '';
    const safeGender = gender ? escapeHtml(gender.toString().slice(0, 20)) : '';
    const safeSubject = escapeHtml((subject || `Raahat Hospital - Appointment ${safeStatus}`).toString().slice(0, 150));

    const emailStatusColor = safeStatus === 'Confirmed' ? '#10B981' : safeStatus === 'Declined' ? '#EF4444' : '#F59E0B';

    // Log a formatted email notification in the server console (clinical receipt simulation)
    console.log(`
================================================================================
📧 [CLINICAL MAIL OUTBOX] OUTBOUND EMAIL DISPATCH
================================================================================
Timestamp:   ${new Date().toISOString()}
To:          ${safeTo}
Subject:     ${safeSubject}
--------------------------------------------------------------------------------
PATIENT:     ${safePatientName} ${safeAge ? `(${safeAge} Yrs, ${safeGender})` : ''}
CONSULTANT:  ${safeDoctorName} | ${safeSpecialty}
SLOT:        ${safeDate} at ${safeTimeSlot}
STATUS:      ${safeStatus.toUpperCase()}
================================================================================
`);

    // Real-world integration: dispatch a real email using Resend API if the key is provided
    const resendApiKey = process.env.RESEND_API_KEY;
    let emailDispatched = false;

    if (resendApiKey) {
      try {
        const htmlContent = `
          <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; color: #1e293b;">
            <div style="text-align: center; padding-bottom: 24px; border-bottom: 2px solid #f1f5f9;">
              <h2 style="margin: 0; color: #0b4da2; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">Raahat Hospital</h2>
              <p style="margin: 4px 0 0 0; color: #1db554; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Compassionate Care, Advanced Diagnostics</p>
            </div>
            
            <div style="padding: 24px 0;">
              <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6;">Dear <strong>${safePatientName}</strong>,</p>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #475569;">
                This is to notify you that your clinical consultation request at Raahat Hospital has been reviewed by our administrative desk.
              </p>
              
              <div style="margin: 0 0 24px 0; padding: 16px; border-radius: 12px; background-color: #f8fafc; border: 1px solid #f1f5f9;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px dashed #e2e8f0;">
                  <span style="font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase;">Request Status</span>
                  <span style="font-size: 14px; font-weight: 900; color: ${emailStatusColor}; text-transform: uppercase; padding: 4px 10px; background-color: ${safeStatus === 'Confirmed' ? '#ecfdf5' : '#fef2f2'}; border-radius: 6px;">
                    ${safeStatus}
                  </span>
                </div>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr>
                    <td style="padding: 6px 0; color: #64748b; width: 40%;"><strong>Patient Name:</strong></td>
                    <td style="padding: 6px 0; color: #1e293b;">${safePatientName} ${safeAge ? `(${safeAge} Yrs, ${safeGender})` : ''}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #64748b;"><strong>Specialty / Dept:</strong></td>
                    <td style="padding: 6px 0; color: #1e293b;">${safeSpecialty}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #64748b;"><strong>Consultant:</strong></td>
                    <td style="padding: 6px 0; color: #1e293b;">${safeDoctorName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #64748b;"><strong>Scheduled Date:</strong></td>
                    <td style="padding: 6px 0; color: #1e293b;">${safeDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0; color: #64748b;"><strong>Time Slot:</strong></td>
                    <td style="padding: 6px 0; color: #1e293b;">${safeTimeSlot}</td>
                  </tr>
                </table>
              </div>
              
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: ${safeStatus === 'Confirmed' ? '#065f46' : '#991b1b'}; font-weight: 600;">
                ${safeStatus === 'Confirmed' 
                  ? '✓ Please arrive 15 minutes before your slot. No advance fee payment is required.' 
                  : '✕ We apologize but this slot could not be secured at this moment. Please choose another date or contact our support desk.'}
              </p>
              
              <div style="padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center;">
                <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                  In case of questions, please call our 24/7 hotline helpline or visit the OPD desk.
                </p>
                <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b; font-weight: 700;">
                  9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002
                </p>
              </div>
            </div>
          </div>
        `;

        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${resendApiKey}`
          },
          body: JSON.stringify({
            from: 'Raahat Hospital <onboarding@resend.dev>',
            to: [safeTo],
            subject: safeSubject,
            html: htmlContent
          }),
          signal: AbortSignal.timeout(2500)
        });

        if (response.ok) {
          emailDispatched = true;
          console.log(`✅ [RESEND SUCCESS] Real clinical email dispatched to ${safeTo} via Resend.`);
        } else {
          const errData = await response.json();
          console.error('✕ [RESEND FAILURE] Failed to dispatch real email:', errData);
        }
      } catch (err: any) {
        if (err.name === 'TimeoutError' || err.message?.includes('timeout') || err.message?.includes('fetch failed')) {
          console.log(`ℹ️ [RESEND NOTE] Resend API is unreachable in preview container network. Falling back to terminal email simulation.`);
        } else {
          console.warn('✕ [RESEND WARNING] Failed during real email dispatch:', err.message || err);
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: emailDispatched 
        ? `Real confirmation email successfully dispatched to ${safeTo} via Resend.`
        : `Simulation complete: Confirmation email logged for ${safeTo}`,
      simulated: !emailDispatched,
      emailDetails: {
        to: safeTo,
        patientName: safePatientName,
        doctorName: safeDoctorName,
        date: safeDate,
        timeSlot: safeTimeSlot,
        status: safeStatus
      }
    });
  } catch (error: any) {
    console.error('Error dispatching clinical confirmation email:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

