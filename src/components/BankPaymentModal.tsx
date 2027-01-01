import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Smartphone,
  CreditCard,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowRight,
  Info,
} from 'lucide-react';
import { motion } from 'motion/react';
import { HOSPITAL_CONFIG } from '../config/hospital';

interface BankPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPayAtCounter: () => Promise<void> | void;
  onBeforeRedirect: (merchantOrderNo: string) => void;
  patientName: string;
  phone: string;
  doctorName: string;
  specialty: string;
  service: string;
  date: string;
  timeSlot: string;
  feeAmount?: number;
}

const ALLOWED_GATEWAY_HOSTS = new Set(['test.sbiepay.sbi', 'www.sbiepay.sbi']);

function isSafeSbiePayGatewayUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_GATEWAY_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export default function BankPaymentModal({
  isOpen,
  onClose,
  onPayAtCounter,
  onBeforeRedirect,
  patientName,
  phone,
  doctorName,
  specialty,
  service,
  date,
  timeSlot,
  feeAmount = HOSPITAL_CONFIG.payment.consultationFeeDefault,
}: BankPaymentModalProps) {
  const [gatewayStatus, setGatewayStatus] = useState<'checking' | 'ready' | 'unconfigured'>('checking');
  const [gatewayMode, setGatewayMode] = useState<'test' | 'production'>('test');
  const [submitting, setSubmitting] = useState(false);
  const [counterSubmitting, setCounterSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setErrorMsg('');
    setSubmitting(false);
    setCounterSubmitting(false);
    setGatewayStatus('checking');

    fetch('/api/sbiepay/initiate', { method: 'GET', cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Payment API unavailable');
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Non-JSON response');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setGatewayMode(data.mode === 'production' ? 'production' : 'test');
        setGatewayStatus(data.configured ? 'ready' : 'unconfigured');
      })
      .catch(() => {
        if (!active) return;
        setGatewayStatus('unconfigured');
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProceedToSbiePay = async () => {
    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/sbiepay/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName,
          phone,
          doctorName,
          specialty,
          service: service || 'General Consultation',
          date,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setGatewayStatus('unconfigured');
        setErrorMsg('Online SBIePay backend is not active in this environment yet. You can complete your booking and pay at the hospital counter.');
        setSubmitting(false);
        return;
      }

      const data = await response.json();

      if (response.status === 503 || data.configured === false) {
        setGatewayStatus('unconfigured');
        setSubmitting(false);
        return;
      }

      if (!response.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not initiate SBIePay transaction. Please try again or pay at the hospital counter.');
        setSubmitting(false);
        return;
      }

      if (!isSafeSbiePayGatewayUrl(data.gatewayUrl)) {
        setErrorMsg('Blocked invalid payment gateway redirect URL.');
        setSubmitting(false);
        return;
      }

      // Persist booking draft so confirmation receipt completes cleanly on SBIePay return redirect
      onBeforeRedirect(data.merchantOrderNo);

      // Standard SBIePay Hosted Checkout form POST (no card details touch our server/browser)
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = data.gatewayUrl;
      form.style.display = 'none';

      const encField = document.createElement('input');
      encField.type = 'hidden';
      encField.name = 'EncryptTrans';
      encField.value = String(data.encryptTrans || '');
      form.appendChild(encField);

      const merchField = document.createElement('input');
      merchField.type = 'hidden';
      merchField.name = 'merchIdVal';
      merchField.value = String(data.merchantId || '');
      form.appendChild(merchField);

      document.body.appendChild(form);
      form.submit();
    } catch {
      setErrorMsg('Network error connecting to payment server. Please check your connection or pay at the hospital counter.');
      setSubmitting(false);
    }
  };

  const handleCounterFallback = async () => {
    setCounterSubmitting(true);
    try {
      await onPayAtCounter();
    } finally {
      setCounterSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={submitting || counterSubmitting ? undefined : onClose}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm z-0"
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative z-50 inline-block w-full max-w-lg p-5 sm:p-7 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100 font-sans"
        >
          {!submitting && !counterSubmitting && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment window"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Header */}
          <div className="flex items-start gap-3.5 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-slate-900 font-outfit">SBIePay Secure Checkout</h3>
                {gatewayStatus === 'ready' && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md border ${
                      gatewayMode === 'production'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {gatewayMode === 'production' ? 'Live Gateway' : 'Test Mode'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {HOSPITAL_CONFIG.name} • {HOSPITAL_CONFIG.address.city}, {HOSPITAL_CONFIG.address.state}
              </p>
            </div>
          </div>

          <div className="space-y-4 mt-4">
            {/* Summary */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">OPD Appointment Summary</span>
                <p className="text-sm font-black text-slate-900">{doctorName}</p>
                <p className="text-blue-700 font-semibold">{service || 'General Consultation'}</p>
                <p className="text-slate-500">
                  Patient: <strong className="text-slate-700">{patientName}</strong>
                </p>
                <p className="text-slate-500">
                  Date: <strong className="text-slate-700">{date}</strong> • {timeSlot}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Booking Fee</span>
                <div className="text-2xl font-black text-blue-700 font-outfit">₹{feeAmount}.00</div>
                <span className="text-[10px] text-emerald-700 font-bold">Single Settlement Account (SBI)</span>
              </div>
            </div>

            {/* Supported Methods Info (Hosted by SBIePay — zero card data collected here) */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <Smartphone className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <p className="text-[11px] font-bold text-slate-700">UPI / QR</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <Building2 className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <p className="text-[11px] font-bold text-slate-700">NetBanking</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <CreditCard className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <p className="text-[11px] font-bold text-slate-700">RuPay / Cards</p>
              </div>
            </div>

            {/* Error message */}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Status states */}
            {gatewayStatus === 'checking' && (
              <div className="py-5 text-center space-y-2 text-xs text-slate-600">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
                <p className="font-semibold">Checking SBIePay gateway status...</p>
              </div>
            )}

            {gatewayStatus === 'ready' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    You will be redirected to the official encrypted <strong>State Bank of India (SBIePay)</strong> payment page to complete your ₹{feeAmount} payment securely. No card, CVV, or banking password is entered on this site.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleProceedToSbiePay}
                  className="w-full min-h-[48px] py-3.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black text-sm rounded-xl transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Redirecting to SBIePay...</span>
                    </>
                  ) : (
                    <>
                      <span>Proceed to SBIePay Secure Payment (₹{feeAmount})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {gatewayStatus === 'unconfigured' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Online SBIePay Gateway Awaiting Bank Activation</p>
                    <p className="leading-relaxed opacity-90">
                      SBIePay server integration is ready, pending official Merchant ID and Encryption Key activation from SBI. No online payment has been charged—you can confirm your appointment now and pay ₹{feeAmount} directly at the hospital OPD counter.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={counterSubmitting}
                  onClick={handleCounterFallback}
                  className="w-full min-h-[48px] py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-sm rounded-xl transition shadow-md shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {counterSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Confirming Booking...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Appointment (Pay ₹{feeAmount} at Counter)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Security Footer */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                Hosted by SBIePay • TLS 1.2+ Encrypted
              </span>
              <span className="font-semibold">A/C: {HOSPITAL_CONFIG.payment.officialBank.bankName}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
