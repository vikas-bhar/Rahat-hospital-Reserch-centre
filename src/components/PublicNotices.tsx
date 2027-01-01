'use client'

import { useEffect, useState, useRef } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { X, Bell, Calendar, ShieldAlert, AlertTriangle, Info, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_NOTICES = [
  {
    id: 'default-1',
    title: "Hospital Operations Update",
    content: "🏥 Welcome to Raahat Multi-Specialty Hospital & Research Centre. We are open 24/7 providing premier medical care, fully staffed ICU, and round-the-clock diagnostic services.",
    priority: "General",
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-2',
    title: "Ambulance Hotline",
    content: "🚨 24/7 Emergency Trauma & Ambulance Service Active. Direct Helplines: +91 70024 30726, +91 93654 00219. Reach us anytime for immediate assistance.",
    priority: "Emergency",
    createdAt: new Date(Date.now() - 60000).toISOString()
  },
  {
    id: 'default-3',
    title: "Free Health Camp",
    content: "🌟 Free Multi-Specialty Health Checkup Camp scheduled for this coming Sunday (9:00 AM to 2:00 PM). Complete examinations, sugar tests, and consultations. Register at front desk.",
    priority: "Important",
    createdAt: new Date(Date.now() - 120000).toISOString()
  },
  {
    id: 'default-4',
    title: "Same-Day OPD Booking Hours",
    content: "⚠️ Same-Day OPD Bookings Closed for Today: Same-day online OPD bookings close at 10:00 AM. Online bookings are open for tomorrow onwards.",
    priority: "Important",
    createdAt: new Date(Date.now() - 180000).toISOString()
  }
];

export default function PublicNotices() {
  const [notices, setNotices] = useState<any[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<any | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getLocalNotices = () => {
      try {
        return JSON.parse(localStorage.getItem('raahat_local_notices') || '[]');
      } catch {
        return [];
      }
    };

    // Initialize with local notices
    const initialLocal = getLocalNotices();
    if (initialLocal.length === 0) {
      setNotices(DEFAULT_NOTICES);
    } else {
      setNotices(initialLocal);
    }

    // Set up snapshot listener for Firestore notices
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalNotices();
      
      // Combine and sort by createdAt
      const combined = [...fetchedNotices, ...local].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      
      if (combined.length === 0) {
        setNotices(DEFAULT_NOTICES);
      } else {
        setNotices(combined);
      }
    }, (error) => {
      console.warn("Firestore onSnapshot failed or was blocked. Using local notices fallback.", error);
      const local = getLocalNotices();
      if (local.length === 0) {
        setNotices(DEFAULT_NOTICES);
      } else {
        setNotices(local);
      }
    });

    // Listen for custom local notice update events
    const handleLocalUpdate = () => {
      const local = getLocalNotices();
      if (local.length === 0) {
        setNotices(DEFAULT_NOTICES);
      } else {
        setNotices(local);
      }
    };
    window.addEventListener('raahat_notices_updated', handleLocalUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener('raahat_notices_updated', handleLocalUpdate);
    };
  }, []);

  if (!isVisible) return null;

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const getPriorityStyles = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'emergency':
        return {
          bg: 'bg-rose-50 border border-rose-200 text-rose-600',
          dot: 'bg-rose-500',
          icon: <ShieldAlert className="w-3 h-3 inline mr-1 text-rose-500" />
        };
      case 'important':
        return {
          bg: 'bg-amber-50 border border-amber-200 text-amber-700',
          dot: 'bg-amber-500',
          icon: <AlertTriangle className="w-3 h-3 inline mr-1 text-amber-500" />
        };
      default:
        return {
          bg: 'bg-blue-50 border border-blue-200 text-blue-600',
          dot: 'bg-blue-500',
          icon: <Info className="w-3 h-3 inline mr-1 text-blue-500" />
        };
    }
  };

  // Duplicate items for seamless loop marquee
  const tickerItems = [...notices, ...notices, ...notices];
  const speedSec = Math.max(notices.length * 15, 25);

  return (
    <>
      <div className="relative bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex items-stretch h-12 sm:h-14 z-20">
        
        {/* Left Side Static Label: Notice Board */}
        <div 
          className="bg-red-50 border-r border-red-100 px-2.5 sm:px-4 md:px-5 flex items-center gap-1.5 sm:gap-2 shrink-0 select-none z-30 shadow-[4px_0_12px_rgba(0,0,0,0.03)]"
        >
          <div className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-red-600"></span>
          </div>
          <span className="text-red-700 font-extrabold text-[10px] sm:text-xs md:text-sm tracking-wider uppercase flex items-center gap-1 sm:gap-1.5 font-sans whitespace-nowrap">
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 animate-bounce" />
            <span className="sm:hidden">NOTICES</span>
            <span className="hidden sm:inline">NOTICE BOARD</span>
          </span>
        </div>

        {/* Center: Marquee Scrolling Track */}
        <div className="flex-1 overflow-hidden relative flex items-center bg-slate-50/70 cursor-pointer group">
          
          {notices.length === 0 ? (
            <div className="w-full text-center text-slate-500 text-sm font-semibold italic flex items-center justify-center gap-1.5 select-none">
              <Clock className="w-4 h-4 text-slate-400" />
              No active notices.
            </div>
          ) : (
            <div 
              ref={tickerRef}
              className="flex items-center whitespace-nowrap animate-marquee"
              style={{
                animationDuration: `${speedSec}s`
              }}
            >
              {tickerItems.map((item, idx) => {
                const priorityInfo = getPriorityStyles(item.priority || 'General');
                return (
                  <div 
                    key={`${item.id}-${idx}`}
                    onClick={() => setSelectedNotice(item)}
                    className="inline-flex items-center gap-3.5 px-6 py-2 mx-2 bg-white/90 border border-slate-200/60 rounded-xl shadow-xs hover:bg-white hover:border-blue-300 transition-all duration-200 group-hover:pause"
                  >
                    {/* Compact priority badge */}
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center select-none ${priorityInfo.bg}`}>
                      {priorityInfo.icon}
                      {item.priority || 'General'}
                    </span>

                    {/* Notice Content / Title (Fully visible in black, bold text) */}
                    <span className="text-sm font-bold text-slate-900 flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/50">
                      📢 <span className="underline decoration-blue-500/30 group-hover:decoration-blue-600 transition-colors">{item.title || "Hospital Announcement"}</span>
                    </span>

                    {/* Notice message preview */}
                    <span className="text-xs text-slate-600 font-medium max-w-[200px] truncate bg-amber-50/50 px-2.5 py-1 rounded-md border border-amber-100">
                      {item.content}
                    </span>

                    {/* Notice Date */}
                    <span className="text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md select-none">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Fade overlays on scroll ends */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none z-10"></div>
        </div>

        {/* Right side Close Button */}
        <div className="flex items-center px-2 border-l border-slate-100 bg-white z-30 shrink-0">
          <button 
            type="button"
            aria-label="Dismiss Notices"
            onClick={() => setIsVisible(false)}
            className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors duration-150 cursor-pointer"
            title="Dismiss Notices"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Styled Inline Keyframes Style block */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Detail Modal Dialog */}
      <AnimatePresence>
        {selectedNotice && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-xl w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="border-b border-slate-100 p-5 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getPriorityStyles(selectedNotice.priority || 'General').bg}`}>
                      {selectedNotice.priority || 'General'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono font-bold flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(selectedNotice.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 leading-snug">
                    📢 {selectedNotice.title || "Hospital Announcement"}
                  </h3>
                </div>
                <button 
                  type="button"
                  aria-label="Close notice details"
                  onClick={() => setSelectedNotice(null)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-full transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 text-slate-800 text-sm font-medium leading-relaxed font-sans whitespace-pre-line">
                  {selectedNotice.content}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setSelectedNotice(null)}
                  className="min-h-[42px] bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all duration-200 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  Close Bulletin
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
