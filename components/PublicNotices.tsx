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
    <div className="bg-[#a20a0a] border-b border-red-800 text-white py-2.5 px-4 shadow-md relative z-50 animate-fade-in">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 font-sans">
        
        {/* Left side: Alert Badge + Notice Box */}
        <div className="flex items-center gap-3 w-full md:flex-1 overflow-hidden">
          {/* Pulse alert badge */}
          <span className="flex items-center gap-1.5 bg-red-950 text-red-200 px-3 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest shrink-0 shadow-inner">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>ALERT</span>
          </span>

          {/* Styled Notice Box */}
          <div className="flex-1 bg-white text-slate-950 border border-red-200/40 shadow-sm px-4 py-2.5 rounded-2xl flex items-center min-w-0">
            <div className="relative h-5 overflow-hidden flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentIndex}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="truncate text-xs font-black leading-5 pr-2 text-slate-900"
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
            <div className="flex items-center gap-1 bg-red-950 text-white px-2 py-1 rounded-xl shadow-sm border border-red-800">
              <button 
                onClick={() => setCurrentIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                className="p-1 hover:bg-white/15 rounded-lg transition cursor-pointer text-red-200 hover:text-white"
                title="Previous Bulletin"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono font-bold min-w-[24px] text-center text-red-100">
                {currentIndex + 1}/{notices.length}
              </span>
              <button 
                onClick={() => setCurrentIndex((prev) => (prev + 1) % notices.length)}
                className="p-1 hover:bg-white/15 rounded-lg transition cursor-pointer text-red-200 hover:text-white"
                title="Next Bulletin"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsVisible(false)}
            className="p-1.5 bg-red-700 hover:bg-red-800 text-white rounded-xl transition cursor-pointer shadow-sm border border-red-500/20"
            title="Dismiss Announcement"
          >
            <X className="w-3.5 h-3.5 font-bold" />
          </button>
        </div>

      </div>
    </div>
  );
}
