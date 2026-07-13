'use client'

import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { X, ChevronRight, ChevronLeft, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
    setNotices(initialLocal);

    // Set up snapshot listener for Firestore notices
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalNotices();
      
      // Combine and sort by createdAt
      const combined = [...fetchedNotices, ...local].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setNotices(combined);
    }, (error) => {
      console.warn("Firestore onSnapshot failed or was blocked. Using local notices fallback.", error);
      setNotices(getLocalNotices());
    });

    // Listen for custom local notice update events
    const handleLocalUpdate = () => {
      const local = getLocalNotices();
      setNotices(local);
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
    <div className="bg-slate-900 border-b border-slate-800 text-slate-100 text-[11px] py-1.5 px-4 shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 font-sans font-semibold">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          {/* Sleek amber pulsing notification badge */}
          <span className="flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase tracking-wider shrink-0 shadow-sm">
            <Bell className="w-3 h-3 text-amber-400 animate-bounce" /> Bulletin
          </span>
          <div className="relative h-4 overflow-hidden flex-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentIndex}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="truncate text-slate-200"
              >
                {notices[currentIndex]?.content}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          {notices.length > 1 && (
            <div className="flex items-center gap-1 bg-slate-800 border border-slate-700/60 px-1 py-0.5 rounded-lg">
              <button 
                onClick={() => setCurrentIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                className="p-0.5 hover:bg-slate-700 hover:text-white rounded transition cursor-pointer text-slate-400"
                title="Previous Bulletin"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <span className="text-[9px] text-slate-300 font-mono font-bold min-w-[20px] text-center">
                {currentIndex + 1}/{notices.length}
              </span>
              <button 
                onClick={() => setCurrentIndex((prev) => (prev + 1) % notices.length)}
                className="p-0.5 hover:bg-slate-700 hover:text-white rounded transition cursor-pointer text-slate-400"
                title="Next Bulletin"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-100 rounded-full transition cursor-pointer"
            title="Dismiss Announcement"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
