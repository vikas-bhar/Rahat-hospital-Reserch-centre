import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, PhoneCall, MessageCircle, Home, ShieldCheck } from 'lucide-react';
import { HOSPITAL_CONFIG } from '../config/hospital';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Raahat Hospital UI Error Boundary caught an error]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40 text-slate-900 flex flex-col justify-between p-4 sm:p-6 font-sans">
          {/* Header */}
          <div className="max-w-3xl mx-auto w-full pt-4 flex items-center justify-between border-b border-slate-200/80 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md">
                R
              </div>
              <div>
                <h1 className="text-base font-black text-slate-900 tracking-tight leading-none">
                  {HOSPITAL_CONFIG.name}
                </h1>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                  Nagaon, Assam • 24/7 Multi-Specialty Care
                </p>
              </div>
            </div>
            <a
              href={`tel:${HOSPITAL_CONFIG.contacts.emergency}`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold shadow hover:bg-rose-700 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Emergency:</span> {HOSPITAL_CONFIG.contacts.emergencyDisplay}
            </a>
          </div>

          {/* Main Error Card */}
          <main className="max-w-xl mx-auto w-full my-auto py-8">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-6 sm:p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-600" />
              
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
                <AlertTriangle className="w-8 h-8 text-amber-500" />
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-2">
                {this.props.fallbackTitle || 'Page View Temporarily Interrupted'}
              </h2>

              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                We encountered a technical rendering pause. Don't worry—our clinical hospital services, OPD, ambulance, and 24/7 emergency units in Nagaon are operating normally.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center mb-6">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition cursor-pointer active:scale-95"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reload Page
                </button>
                <button
                  type="button"
                  onClick={this.handleGoHome}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  Go to Homepage
                </button>
              </div>

              {/* Direct Hospital Contact Links */}
              <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 text-left mb-4">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  Immediate Assistance Options
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <a
                    href={`tel:${HOSPITAL_CONFIG.contacts.reception}`}
                    className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200/60 text-slate-700 hover:border-blue-400 hover:text-blue-700 transition font-medium"
                  >
                    <PhoneCall className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Reception: {HOSPITAL_CONFIG.contacts.receptionDisplay}</span>
                  </a>
                  <a
                    href={`https://wa.me/${HOSPITAL_CONFIG.whatsapp.number}?text=${encodeURIComponent('Hello Raahat Hospital, I need help booking an appointment.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200/60 text-emerald-800 hover:border-emerald-400 transition font-medium"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>WhatsApp Support</span>
                  </a>
                </div>
              </div>

              {/* Collapsible diagnostic details */}
              <div className="pt-2 text-left">
                <button
                  type="button"
                  onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
                  className="text-[11px] font-semibold text-slate-600 hover:text-slate-800 underline cursor-pointer"
                >
                  {this.state.showDetails ? 'Hide technical diagnostics' : 'Show technical diagnostics'}
                </button>
                {this.state.showDetails && (
                  <div className="mt-2 p-3 bg-slate-900 text-emerald-400 font-mono text-[11px] rounded-lg overflow-x-auto max-h-48 border border-slate-800 text-left">
                    <p className="font-bold text-rose-400">{this.state.error?.toString()}</p>
                    <pre className="mt-1 text-[10px] text-slate-400 whitespace-pre-wrap">
                      {this.state.errorInfo?.componentStack || 'No component stack available'}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="max-w-3xl mx-auto w-full text-center pb-4 text-xs text-slate-600">
            © {new Date().getFullYear()} {HOSPITAL_CONFIG.name}. {HOSPITAL_CONFIG.address.line1}, {HOSPITAL_CONFIG.address.city}, {HOSPITAL_CONFIG.address.state} - {HOSPITAL_CONFIG.address.pinCode}.
          </footer>
        </div>
      );
    }

    return this.props.children;
  }
}
export default ErrorBoundary;
