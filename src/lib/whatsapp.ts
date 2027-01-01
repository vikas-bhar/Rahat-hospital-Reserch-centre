export interface AppointmentNotificationData {
  id?: string;
  name: string;
  phone: string;
  address?: string;
  age?: string;
  gender?: string;
  email?: string;
  doctor?: string;
  specialty?: string;
  service?: string;
  date: string;
  timeSlot: string;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  transactionId?: string;
  amount?: number;
}

import { HOSPITAL_CONFIG } from '../config/hospital';

export const HOSPITAL_OFFICIAL_PHONE = HOSPITAL_CONFIG.contacts.emergencyDisplay;
export const HOSPITAL_WHATSAPP_NUMBER = HOSPITAL_CONFIG.whatsapp.number;
export const HOSPITAL_ADDRESS = `${HOSPITAL_CONFIG.address.line1}, ${HOSPITAL_CONFIG.address.city}, ${HOSPITAL_CONFIG.address.state} - ${HOSPITAL_CONFIG.address.pinCode}`;
export const HOSPITAL_MAPS_LINK = HOSPITAL_CONFIG.address.googleMapsDirectionsUrl;

/**
 * Standardizes phone numbers to clean international format for WhatsApp (e.g., 919876543210)
 */
export function sanitizeWhatsAppPhone(phone: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Formats a comprehensive, professional WhatsApp appointment confirmation receipt
 */
export function generateWhatsAppReceiptText(data: AppointmentNotificationData): string {
  const patientName = data.name || 'Valued Patient';
  const ageGender = [data.age ? `${data.age} Yrs` : '', data.gender].filter(Boolean).join(', ');
  const doctorName = data.doctor || 'Any On-Duty Consultant';
  const specialty = data.specialty || 'General OPD Consultation';
  const bookingDate = data.date || 'Scheduled Date';
  const timeSlot = data.timeSlot || 'Scheduled Slot';
  const status = (data.status || 'Confirmed').toUpperCase();
  const payment = data.paymentStatus === 'Paid' 
    ? `✅ PAID (₹${data.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault}) via ${data.paymentMethod || 'Official Bank Gateway'}\nRef: ${data.transactionId || 'TXN-' + Date.now().toString().slice(-6)}`
    : `🟡 Pay at Hospital Counter (₹${data.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})`;
  const bookingId = data.id || `RHT-${Date.now().toString().slice(-6)}`;

  return (
`🏥 *${HOSPITAL_CONFIG.name.toUpperCase()}*
_Multi-Specialty Healthcare & Trauma Care_
📍 ${HOSPITAL_CONFIG.address.city}, ${HOSPITAL_CONFIG.address.state} | 📞 ${HOSPITAL_CONFIG.contacts.emergencyDisplay}

*APPOINTMENT CONFIRMATION RECEIPT*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎫 *Booking Token ID:* #${bookingId}
👤 *Patient Name:* ${patientName}${ageGender ? ` (${ageGender})` : ''}
${data.address ? `🏡 *Location:* ${data.address}\n` : ''}👨‍⚕️ *Consultant:* ${doctorName}
🩺 *Specialty / Dept:* ${specialty}
📅 *Date of Visit:* ${bookingDate}
⏰ *Time Slot:* ${timeSlot}
💳 *Payment Status:* ${payment}
📊 *Status:* *${status}*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 *PATIENT INSTRUCTIONS:*
1. Please report to the OPD Reception 15 minutes prior to your time slot.
2. Present this digital WhatsApp receipt at the registration desk for priority token verification.
3. For emergency trauma care, ambulance, or rescheduling, contact our 24/7 hotline directly: ${HOSPITAL_CONFIG.contacts.emergencyDisplay} / ${HOSPITAL_CONFIG.contacts.receptionDisplay}.

🗺️ *Hospital Location on Google Maps:*
${HOSPITAL_MAPS_LINK}

_Thank you for choosing Raahat Hospital. Wishing you good health!_`
  );
}

function safeOpenExternal(url: string): void {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'wa.me') {
      return;
    }
    const a = document.createElement('a');
    a.href = parsed.toString();
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (document.body.contains(a)) {
        document.body.removeChild(a);
      }
    }, 100);
  } catch {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' && parsed.hostname === 'wa.me') {
        window.open(parsed.toString(), '_blank', 'noopener,noreferrer');
      }
    } catch {
      // Ignore malformed URLs
    }
  }
}

/**
 * Opens WhatsApp conversation with pre-filled message for the patient
 */
export function openPatientWhatsApp(data: AppointmentNotificationData): void {
  const cleanPhone = sanitizeWhatsAppPhone(data.phone);
  const text = encodeURIComponent(generateWhatsAppReceiptText(data));
  const url = cleanPhone 
    ? `https://wa.me/${cleanPhone}?text=${text}`
    : `https://wa.me/?text=${text}`;
  safeOpenExternal(url);
}

/**
 * Sends a copy of the booking alert to Raahat Hospital's official appointment desk WhatsApp
 */
export function openHospitalDeskWhatsApp(data: AppointmentNotificationData): void {
  const text = encodeURIComponent(
`🏥 *NEW APPOINTMENT REGISTRATION ALERT*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 *Patient:* ${data.name} (${data.phone})
👨‍⚕️ *Doctor:* ${data.doctor || 'Any Specialist'}
🩺 *Department:* ${data.specialty}
📅 *Date:* ${data.date} at ${data.timeSlot}
💳 *Payment:* ${data.paymentStatus === 'Paid' ? `PAID (₹${data.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault}) - ${data.transactionId || ''}` : 'Pay at Counter'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Please confirm OPD room availability and prepare patient file.`
  );
  safeOpenExternal(`https://wa.me/${HOSPITAL_WHATSAPP_NUMBER}?text=${text}`);
}
