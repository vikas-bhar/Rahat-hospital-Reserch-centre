'use client'

import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Megaphone, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PublicNotices() {
  const [notices, setNotices] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setNotices(fetchedNotices);
    });
    return () => unsubscribe();
  }, []);

  // Auto-scroll notices if there are multiple
  useEffect(() => {
    if (notices.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % notices.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [notices]);

  if (!isVisible || notices.length === 0) return null;

  return (
    <div className="bg-amber-500 text-white text-xs py-2 px-4 border-b border-amber-600 shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 font-medium">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          <span className="flex items-center gap-1 bg-amber-600 text-white px-2 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider shrink-0 shadow-sm">
            <Megaphone className="w-3.5 h-3.5" /> Notice
          </span>
          <div className="relative h-4 overflow-hidden flex-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentIndex}
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -15, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="truncate font-semibold"
              >
                {notices[currentIndex]?.content}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          {notices.length > 1 && (
            <div className="flex items-center gap-1 bg-amber-600/40 px-1.5 py-0.5 rounded-md">
              <button 
                onClick={() => setCurrentIndex((prev) => (prev - 1 + notices.length) % notices.length)}
                className="p-0.5 hover:bg-white/10 rounded transition cursor-pointer"
                title="Previous Notice"
              >
                <ChevronLeft className="w-3 h-3 text-white" />
              </button>
              <span className="text-[10px] text-amber-50 font-bold min-w-[24px] text-center">
                {currentIndex + 1}/{notices.length}
              </span>
              <button 
                onClick={() => setCurrentIndex((prev) => (prev + 1) % notices.length)}
                className="p-0.5 hover:bg-white/10 rounded transition cursor-pointer"
                title="Next Notice"
              >
                <ChevronRight className="w-3 h-3 text-white" />
              </button>
            </div>
          )}
          <button 
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-white/10 rounded-full transition cursor-pointer text-amber-100 hover:text-white"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
