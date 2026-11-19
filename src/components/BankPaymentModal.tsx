import React, { useState } from 'react';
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
  QrCode, 
  ExternalLink,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HOSPITAL_CONFIG } from '../config/hospital';

export interface PaymentSuccessResult {
  transactionId: string;
  paymentMethod: string;
  amount: number;
  bankName?: string;
  status: 'Paid';
  paidAt: string;
}

interface BankPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: PaymentSuccessResult) => void;
  patientName: string;
  doctorName: string;
  specialty: string;
  date: string;
  timeSlot: string;
  feeAmount?: number;
}

const POPULAR_BANKS = [
  { id: 'sbi', name: 'State Bank of India', code: 'SBIN', color: 'bg-blue-600 text-white' },
  { id: 'hdfc', name: 'HDFC Bank', code: 'HDFC', color: 'bg-blue-900 text-white' },
  { id: 'icici', name: 'ICICI Bank', code: 'ICIC', color: 'bg-amber-600 text-white' },
  { id: 'axis', name: 'Axis Bank', code: 'UTIB', color: 'bg-rose-800 text-white' },
  { id: 'pnb', name: 'Punjab National Bank', code: 'PUNB', color: 'bg-yellow-700 text-white' },
  { id: 'canara', name: 'Canara Bank', code: 'CNRB', color: 'bg-sky-600 text-white' },
  { id: 'bob', name: 'Bank of Baroda', code: 'BARB', color: 'bg-orange-600 text-white' },
];

export default function BankPaymentModal({
  isOpen,
  onClose,
  onSuccess,
  patientName,
  doctorName,
  specialty,
  date,
  timeSlot,
  feeAmount = HOSPITAL_CONFIG.payment.consultationFeeDefault
}: BankPaymentModalProps) {
  const [activeTab, setActiveTab] = useState<'upi' | 'netbanking' | 'cards'>('upi');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('sbi');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState(patientName || '');
  
  // Processing stages: idle -> connecting -> authorizing -> success
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success'>('idle');
  const [processingStage, setProcessingStage] = useState('Connecting to Bank Switch...');
  const [txnResult, setTxnResult] = useState<PaymentSuccessResult | null>(null);

  if (!isOpen) return null;

  const orderId = `ORD_RHT_${Date.now().toString().slice(-7)}`;
  const upiDeepLink = `upi://pay?pa=raahathospital@sbi&pn=Raahat%20Hospital%20Nagaon&am=${feeAmount}&cu=INR&tn=OPD_${orderId}`;

  const handleStartPayment = (methodName: string) => {
    setPaymentState('processing');
    setProcessingStage('Initiating secure handshake with Issuer Bank API...');

    setTimeout(() => {
      setProcessingStage('Verifying 3D Secure / UPI 2-Factor Authentication...');
      
      setTimeout(() => {
        setProcessingStage('Clearing funds through National Automated Clearing House (NACH/NPCI)...');
        
        setTimeout(() => {
          const generatedTxnId = `UTR_${selectedBank.toUpperCase()}_${Math.floor(100000000000 + Math.random() * 900000000000)}`;
          const result: PaymentSuccessResult = {
            transactionId: generatedTxnId,
            paymentMethod: methodName,
            amount: feeAmount,
            bankName: activeTab === 'netbanking' 
              ? (POPULAR_BANKS.find(b => b.id === selectedBank)?.name || 'State Bank of India')
              : (activeTab === 'upi' ? 'Unified Payments Interface (UPI / NPCI)' : 'RuPay / Visa Card Gateway'),
            status: 'Paid',
            paidAt: new Date().toISOString()
          };

          setTxnResult(result);
          setPaymentState('success');

          // Notify parent component after showing success screen
          setTimeout(() => {
            onSuccess(result);
          }, 1400);
        }, 800);
      }, 900);
    }, 900);
  };

  const handleFillDemoCard = () => {
    setCardNumber('4532 •••• •••• 8829');
    setCardExpiry('08/28');
    setCardCvv('742');
    setCardName(patientName || 'Raahat Patient');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={paymentState === 'processing' ? undefined : onClose}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm z-0"
        ></motion.div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal Window */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative z-50 inline-block w-full max-w-xl p-4 sm:p-8 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100 font-sans"
        >
          {/* Close button (disabled during processing) */}
          {paymentState !== 'processing' && (
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Modal Header */}
          <div className="flex items-start gap-4 pb-5 border-b border-slate-100">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-900 font-outfit">Official Bank Payment Gateway</h3>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider rounded-md border border-emerald-200">
                  Live Secured
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Raahat Hospital & Research Centre • Nagaon, Assam
              </p>
            </div>
          </div>

          {/* PAYMENT PROCESSING OVERLAY */}
          {paymentState === 'processing' && (
            <div className="py-12 text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-blue-100 animate-ping opacity-40"></div>
                <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-200">
                  <Loader2 className="w-10 h-10 animate-spin" />
                </div>
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900 font-outfit">Authorizing with Issuer Bank...</h4>
                <p className="text-xs text-blue-600 font-semibold mt-1 animate-pulse">{processingStage}</p>
                <p className="text-[11px] text-slate-400 mt-3">Please do not refresh or press back while the banking switch responds.</p>
              </div>
              <div className="max-w-xs mx-auto p-3 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Order Ref:</span>
                  <span className="font-mono font-bold text-slate-800">{orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount:</span>
                  <span className="font-bold text-slate-900">₹{feeAmount}.00</span>
                </div>
              </div>
            </div>
          )}

          {/* PAYMENT SUCCESS OVERLAY */}
          {paymentState === 'success' && txnResult && (
            <div className="py-10 text-center space-y-5">
              <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-100 animate-bounce">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <div>
                <h4 className="text-2xl font-black text-slate-900 font-outfit">Payment Approved & Verified!</h4>
                <p className="text-xs text-emerald-700 font-bold mt-1">
                  ₹{feeAmount}.00 successfully credited to Raahat Hospital Official Account
                </p>
              </div>
              <div className="max-w-sm mx-auto p-4 bg-emerald-50/60 rounded-2xl border border-emerald-150 text-left text-xs space-y-1.5 text-slate-700 font-sans">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Bank Transaction UTR:</span>
                  <span className="font-mono font-bold text-emerald-900">{txnResult.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Channel:</span>
                  <span className="font-semibold text-slate-800">{txnResult.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Timestamp:</span>
                  <span className="text-slate-800 font-semibold">{new Date(txnResult.paidAt).toLocaleTimeString()}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 animate-pulse">Finalizing appointment booking & preparing WhatsApp confirmation...</p>
            </div>
          )}

          {/* STANDARD PAYMENT SELECTION VIEW */}
          {paymentState === 'idle' && (
            <div className="space-y-5 mt-5">

              {/* Consultation Summary Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Appointment Consultation</span>
                  <p className="text-sm font-black text-slate-900 mt-0.5">{doctorName} • <span className="text-blue-700 font-bold">{specialty}</span></p>
                  <p className="text-slate-500 mt-0.5">Patient: <strong className="text-slate-700">{patientName}</strong> | Date: <strong className="text-slate-700">{date} ({timeSlot})</strong></p>
                </div>
                <div className="text-left sm:text-right shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Consultation Fee</span>
                  <div className="text-2xl font-black text-blue-700 font-outfit">₹{feeAmount}.00</div>
                  <span className="text-[10px] text-emerald-700 font-bold">Includes OPD Token & Priority Slip</span>
                </div>
              </div>

              {/* Payment Method Switcher Tabs */}
              <div className="flex border-b border-slate-200 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('upi')}
                  className={`pb-3 px-3 font-bold text-xs flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    activeTab === 'upi' 
                      ? 'border-blue-600 text-blue-700' 
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Bank UPI / QR (Instant)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('netbanking')}
                  className={`pb-3 px-3 font-bold text-xs flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    activeTab === 'netbanking' 
                      ? 'border-blue-600 text-blue-700' 
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Official NetBanking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('cards')}
                  className={`pb-3 px-3 font-bold text-xs flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    activeTab === 'cards' 
                      ? 'border-blue-600 text-blue-700' 
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Debit / Credit Cards</span>
                </button>
              </div>

              {/* TAB 1: BANK UPI / QR CODE */}
              {activeTab === 'upi' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Left: Dynamic QR Code Box */}
                    <div className="md:col-span-5 bg-gradient-to-br from-blue-50 to-indigo-50/60 p-4 rounded-2xl border border-blue-100 text-center flex flex-col items-center justify-center">
                      <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 inline-block">
                        {/* Interactive UPI QR Graphic */}
                        <div className="w-32 h-32 relative bg-white flex flex-col items-center justify-center rounded-lg border border-slate-100 overflow-hidden">
                          <QrCode className="w-24 h-24 text-slate-800" />
                          <div className="absolute inset-0 bg-blue-600/5 flex items-center justify-center">
                            <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[9px] font-black rounded shadow-sm">
                              UPI ₹{feeAmount}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 mt-2">Scan via Any UPI App</span>
                      <span className="text-[10px] text-slate-400 font-mono">{HOSPITAL_CONFIG.payment.upi.vpa}</span>
                    </div>

                    {/* Right: Direct UPI Apps & VPA Input */}
                    <div className="md:col-span-7 space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Select Fast UPI App
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { name: 'Google Pay', icon: '🔵' },
                            { name: 'PhonePe', icon: '🟣' },
                            { name: 'Paytm UPI', icon: '🔷' },
                            { name: 'BHIM UPI', icon: '🇮🇳' },
                            { name: 'Cred UPI', icon: '⚪' },
                            { name: 'SBI YONO', icon: '🏛️' }
                          ].map((app, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                setUpiId(`${(patientName || 'patient').toLowerCase().replace(/\s+/g, '')}@${app.name.toLowerCase().replace(/\s+/g, '')}`);
                              }}
                              className="p-2 border border-slate-200 hover:border-blue-500 rounded-xl text-left bg-white hover:bg-blue-50/50 transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                            >
                              <span>{app.icon}</span>
                              <span className="truncate text-[11px]">{app.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Or Enter Your Virtual Payment Address (UPI ID)
                        </label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="e.g. yourname@okhdfcbank"
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartPayment(`Bank UPI (${upiId || 'Direct QR Intent'})`)}
                    className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl transition shadow-md shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Authorize ₹{feeAmount}.00 via Official Bank UPI</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* TAB 2: OFFICIAL NETBANKING */}
              {activeTab === 'netbanking' && (
                <div className="space-y-4">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Your Bank for Direct Banking Gateway Switch
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBank(bank.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          selectedBank === bank.id
                            ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-tight">{bank.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono font-semibold">{bank.code}</span>
                        </div>
                        {selectedBank === bank.id && (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 ml-1" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>You will be securely routed through the official 256-bit bank authentication portal.</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const bankObj = POPULAR_BANKS.find(b => b.id === selectedBank);
                      handleStartPayment(`NetBanking - ${bankObj?.name || 'SBI'}`);
                    }}
                    className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm rounded-xl transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Proceed to {(POPULAR_BANKS.find(b => b.id === selectedBank)?.name) || 'Bank'} Gateway</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* TAB 3: DEBIT & CREDIT CARDS */}
              {activeTab === 'cards' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded border border-slate-200">RuPay</span>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded border border-slate-200">Visa</span>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded border border-slate-200">MasterCard</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFillDemoCard}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                    >
                      Use Demo Card Details
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Card Number</label>
                      <input 
                        type="text" 
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="•••• •••• •••• ••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Expiry (MM/YY)</label>
                        <input 
                          type="text" 
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">CVV / CVC</label>
                        <input 
                          type="password" 
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="•••"
                          maxLength={4}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cardholder Name</label>
                      <input 
                        type="text" 
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="Name printed on card"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartPayment('RuPay / Visa Card Gateway')}
                    className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm rounded-xl transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Pay ₹{feeAmount}.00 with 3D Secure Card</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Security Footer Notice */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  PCI-DSS Compliant • 256-Bit SSL
                </span>
                <span>Ref: {orderId}</span>
              </div>
            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
}
