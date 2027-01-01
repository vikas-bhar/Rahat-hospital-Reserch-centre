import { X, ShieldCheck, FileText, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { HOSPITAL_CONFIG } from '../config/hospital';

export type PolicyTab = 'privacy' | 'terms' | 'refund';

interface PolicyModalProps {
  activePolicy: PolicyTab | null;
  onChangeTab: (tab: PolicyTab) => void;
  onClose: () => void;
}

export default function PolicyModal({ activePolicy, onChangeTab, onClose }: PolicyModalProps) {
  if (!activePolicy) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-0"
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative z-50 inline-block w-full max-w-2xl p-5 sm:p-8 my-6 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100 font-sans"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="pr-12 mb-5">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-outfit">
              {HOSPITAL_CONFIG.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Official Hospital Policies &amp; Online Payment Disclosures
            </p>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-5">
            <button
              type="button"
              onClick={() => onChangeTab('privacy')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activePolicy === 'privacy'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('terms')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activePolicy === 'terms'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Terms &amp; Conditions</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('refund')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activePolicy === 'refund'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Refund &amp; Cancellation</span>
            </button>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
            {activePolicy === 'privacy' && (
              <>
                <h4 className="font-bold text-slate-900 text-base">Privacy Policy</h4>
                <p>
                  {HOSPITAL_CONFIG.name} collects only the minimum patient details required to schedule OPD appointments (full name, age, gender, address, district, mobile number, selected service, doctor, and preferred date).
                </p>
                <p>
                  <strong>Payment Data Security:</strong> Online OPD booking fee payments are processed through the official hosted <strong>State Bank of India (SBIePay)</strong> gateway over encrypted HTTPS (TLS 1.2+). We do not collect, transmit, or store debit/credit card numbers, CVV codes, UPI PINs, or net banking passwords on our servers or website.
                </p>
                <p>
                  Patient contact details are used strictly for OPD token generation, appointment verification, and hospital communication. We never sell or share personal information with third-party marketers.
                </p>
                <p>
                  For privacy inquiries or data correction requests, contact us at <strong>{HOSPITAL_CONFIG.contacts.email}</strong> or call <strong>{HOSPITAL_CONFIG.contacts.emergencyDisplay}</strong>.
                </p>
              </>
            )}

            {activePolicy === 'terms' && (
              <>
                <h4 className="font-bold text-slate-900 text-base">Terms &amp; Conditions</h4>
                <p>
                  By booking an outpatient (OPD) appointment through this portal, you confirm that all submitted patient details are accurate. The online booking fee is <strong>₹{HOSPITAL_CONFIG.payment.consultationFeeDefault}.00 INR</strong> per consultation registration token.
                </p>
                <p>
                  <strong>Appointment Timings:</strong> Same-day online OPD bookings close at 10:00 AM. Bookings made after 10:00 AM apply to the next available date. Doctor OPD timings may change due to emergency surgical or critical care duties.
                </p>
                <p>
                  <strong>Payment Settlement:</strong> All authorized online transactions are settled to the official State Bank of India current account of <strong>{HOSPITAL_CONFIG.payment.officialBank.accountName}</strong>.
                </p>
                <p>
                  For medical emergencies, please visit our 24×7 Emergency &amp; Trauma department directly rather than relying on online OPD booking.
                </p>
              </>
            )}

            {activePolicy === 'refund' && (
              <>
                <h4 className="font-bold text-slate-900 text-base">Refund &amp; Cancellation Policy</h4>
                <p>
                  <strong>Cancellations by Patient:</strong> Patients may request cancellation or rescheduling by calling our reception desk at <strong>{HOSPITAL_CONFIG.contacts.receptionDisplay}</strong> or emailing <strong>{HOSPITAL_CONFIG.contacts.email}</strong> with their Booking Token ID and bank transaction reference before the scheduled OPD session.
                </p>
                <p>
                  <strong>Doctor Unavailability / Duplicate Payment:</strong> If an appointment is cancelled by {HOSPITAL_CONFIG.shortName}, or if a duplicate payment is debited due to a network/bank issue, the full online booking fee (₹{HOSPITAL_CONFIG.payment.consultationFeeDefault}.00) will be refunded.
                </p>
                <p>
                  <strong>Refund Timeline:</strong> Approved refunds are processed back to the original payment source through SBIePay / State Bank of India within <strong>5–7 working days</strong> (subject to issuing bank settlement timelines).
                </p>
                <p>
                  <strong>Address:</strong> {HOSPITAL_CONFIG.address.line1}, {HOSPITAL_CONFIG.address.city}, {HOSPITAL_CONFIG.address.state} - {HOSPITAL_CONFIG.address.pinCode}.
                </p>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
