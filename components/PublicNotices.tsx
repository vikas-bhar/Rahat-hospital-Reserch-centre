'use client'

import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { X, ChevronRight, ChevronLeft, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_NOTICES = [
  {
    id: 'default-1',
    content: "🏥 Welcome to Raahat Multi-Specialty Hospital & Research Centre. We are open 24/7 providing premier medical care.",
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-2',
    content: "🚨 24/7 Emergency Trauma & Ambulance Service Active. Helplines: +91 94152 23220, +91 94152 23321.",
    createdAt: new Date(Date.now() - 60000).toISOString()
  },
  {
    id: 'default-3',
    content: "🌟 Free Multi-Specialty Health Checkup Camp scheduled for this coming Sunday (9:00 AM to 2:00 PM). Register at desk.",
    createdAt: new Date(Date.now() - 120000).toISOString()
  }
];

export default function PublicNotices() {
  const [notices, setNotices] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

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

  // Auto-scroll notices if there are multiple
  useEffect(() => {
    if (notices.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % notices.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [notices]);

  if (!isVisible || notices.length === 0) return null;

  return (
    <div className="bg-white border-2 border-red-500/20 text-slate-900 py-3 px-5 shadow-md rounded-2xl relative z-30 animate-fade-in backdrop-blur-md">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 font-sans">
        
        {/* Left side: Alert Badge + Notice Box */}
        <div className="flex items-center gap-3 w-full md:flex-1">
          {/* Pulse alert badge */}
          <span className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider shrink-0 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span>NOTICE BOARD</span>
          </span>

          {/* Styled Notice Box */}
          <div className="flex-1 bg-slate-50 border border-slate-200/60 shadow-inner px-4 py-2 rounded-xl flex items-center min-w-0">
            <div className="relative min-h-[24px] flex-1 min-w-0 flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentIndex}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="whitespace-normal text-xs md:text-sm font-bold text-black font-sans leading-relaxed"
                >
                  {notices[currentIndex]?.content}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
        
        {/* Navigation & Close */}
        <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto justify-end">
          {notices.length > 1 && (
            <div className="flex items-center gap-1 bg-slate-100 text-slate-800 px-2 py-1 rounded-xl shadow-sm border border-slate-200">
              <button 
                onClick={() => setCurrentIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                className="p-1 hover:bg-slate-200 rounded-lg transition cursor-pointer text-slate-600 hover:text-black"
                title="Previous Bulletin"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono font-bold min-w-[24px] text-center text-slate-700">
                {currentIndex + 1}/{notices.length}
              </span>
              <button 
                onClick={() => setCurrentIndex((prev) => (prev + 1) % notices.length)}
                className="p-1 hover:bg-slate-200 rounded-lg transition cursor-pointer text-slate-600 hover:text-black"
                title="Next Bulletin"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsVisible(false)}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-black rounded-xl transition cursor-pointer shadow-sm border border-slate-200"
            title="Dismiss Announcement"
          >
            <X className="w-3.5 h-3.5 font-bold" />
          </button>
        </div>

      </div>
    </div>
  );
}
