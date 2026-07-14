import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, subject, patientName, doctorName, date, timeSlot, status, specialty } = body;

    if (!to) {
      return NextResponse.json({ success: false, error: 'Recipient email is required' }, { status: 400 });
    }

    const emailStatusColor = status === 'Confirmed' ? '#10B981' : '#EF4444';
    const emailHeaderBackground = '#0B4DA2';

    // Log a beautifully formatted email notification in the server console (clinical receipt simulation)
    console.log(`
================================================================================
📧 [CLINICAL MAIL OUTBOX] OUTBOUND EMAIL SIMULATOR
================================================================================
Timestamp:   ${new Date().toISOString()}
To:          ${to}
Subject:     ${subject || `Raahat Hospital - Appointment ${status}`}
--------------------------------------------------------------------------------

+------------------------------------------------------------------+
|                          RAAHAT HOSPITAL                         |
|             "Compassionate Care, Advanced Diagnostics"           |
|            Bhalukdubi, Goalpara, Assam, India - 783121           |
+------------------------------------------------------------------+
|                                                                  |
|  Dear ${patientName},                                              |
|                                                                  |
|  This is to notify you that your clinical consultation request   |
|  at Raahat Hospital has been reviewed by our administrative       |
|  desk.                                                           |
|                                                                  |
|  STATUS:   [ ${status.toUpperCase()} ]                           |
|                                                                  |
|  --------------------------------------------------------------  |
|  PATIENT APPOINTMENT DETAILS:                                    |
|  --------------------------------------------------------------  |
|  Patient Name:   ${patientName}                                  |
|  Specialty:      ${specialty}                                    |
|  Consultant:     ${doctorName}                                   |
|  Date:           ${date}                                         |
|  Time Slot:      ${timeSlot}                                     |
|  --------------------------------------------------------------  |
|                                                                  |
|  ${status === 'Confirmed' 
     ? 'Please arrive 15 minutes before your slot. No advance fee payment is required.' 
     : 'We apologize but this slot could not be secured. Please choose another date or contact our support desk.'}
|                                                                  |
|  In case of questions, please call our 24/7 hotline.             |
|                                                                  |
|  Warm regards,                                                   |
|  OPD Desk | Raahat Hospital Administration                       |
+------------------------------------------------------------------+

================================================================================
`);

    // In a real-world production environment, we would import nodemailer or call Resend API here.
    // Example:
    // const resendApiKey = process.env.RESEND_API_KEY;
    // if (resendApiKey) {
    //   await fetch('https://api.resend.com/emails', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //       'Authorization': `Bearer ${resendApiKey}`
    //     },
    //     body: JSON.stringify({
    //       from: 'Raahat Hospital <appointments@raahathospital.com>',
    //       to: [to],
    //       subject: subject,
    //       html: `<div>...</div>`
    //     })
    //   });
    // }

    return NextResponse.json({ 
      success: true, 
      message: `Confirmation email dispatched to ${to}`,
      simulated: true,
      emailDetails: {
        to,
        patientName,
        doctorName,
        date,
        timeSlot,
        status
      }
    });
  } catch (error: any) {
    console.error('Error dispatching clinical confirmation email:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
