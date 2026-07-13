'use client'

import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Megaphone, Search, Clock, Calendar, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PublicNoticeBoard() {
  const [notices, setNotices] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const getLocalNotices = () => {
    try {
      return JSON.parse(localStorage.getItem('raahat_local_notices') || '[]');
    } catch {
      return [];
    }
  };

  useEffect(() => {
    // Initial load from local storage
    setNotices(getLocalNotices());
    setLoading(true);

    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalNotices();
      
      const combined = [...fetchedNotices, ...local].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      
      setNotices(combined);
      setLoading(false);
    }, (error) => {
      console.warn("Firestore onSnapshot failed. Falling back to local storage.", error);
      setNotices(getLocalNotices());
      setLoading(false);
    });

    // Listen for notice upload events from the admin panel
    const handleLocalUpdate = () => {
      setNotices(getLocalNotices());
    };
    window.addEventListener('raahat_notices_updated', handleLocalUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener('raahat_notices_updated', handleLocalUpdate);
    };
  }, []);

  // Filter notices based on search query
  const filteredNotices = notices.filter(notice => 
    notice.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Format date helper
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Date unavailable';
    }
  };

  // Helper to determine if notice is "New" (under 48 hours old)
  const isNewNotice = (dateString: string) => {
    try {
      const noticeDate = new Date(dateString).getTime();
      const now = new Date().getTime();
      const diffInHours = (now - noticeDate) / (1000 * 60 * 60);
      return diffInHours < 48;
    } catch {
      return false;
    }
  };

  return (
    <section id="notices" className="px-6 py-24 bg-slate-50 border-y border-slate-100 scroll-mt-16">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Megaphone className="w-3.5 h-3.5 text-amber-600 animate-pulse" /> Official Notice Board
            </div>
            <h2 className="text-3xl md:text-5xl font-serif text-slate-900 leading-tight">
              Hospital Bulletins & Public Announcements
            </h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed font-sans">
              Stay updated with the latest clinical announcements, camp details, public safety alerts, and administrative updates from Raahat Hospital.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80 shrink-0">
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium transition"
            />
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Notices Content */}
        {loading && notices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mb-3" />
            <p className="text-sm text-slate-500 font-medium">Fetching active bulletins...</p>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm text-center px-4">
            <AlertCircle className="w-12 h-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-800 font-serif">No Notices Found</h3>
            <p className="text-sm text-slate-500 max-w-sm mt-2">
              {searchQuery ? `No notices match your search term "${searchQuery}". Try searching for something else.` : 'There are currently no active public announcements on the notice board.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-4 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 transition rounded-xl"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredNotices.map((notice, index) => {
                const isNew = isNewNotice(notice.createdAt);
                return (
                  <motion.div
                    key={notice.id || index}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                    className={`relative flex flex-col justify-between bg-white rounded-3xl p-6 shadow-sm border transition hover:shadow-md ${
                      isNew 
                        ? 'border-amber-200 shadow-amber-50/20 ring-1 ring-amber-500/5' 
                        : 'border-slate-100'
                    }`}
                  >
                    <div>
                      {/* Badge and Time */}
                      <div className="flex items-center justify-between mb-4 gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formatDate(notice.createdAt).split(' at ')[0]}
                        </span>
                        
                        {isNew && (
                          <span className="bg-amber-500 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                            New
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                        {notice.content}
                      </p>
                    </div>

                    {/* Footer Info */}
                    <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 font-semibold text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(notice.createdAt).split(' at ')[1] || 'Today'}
                      </span>
                      <span className="text-slate-400 bg-slate-50 border px-2 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wide">
                        Verified Announcement
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

      </div>
    </section>
  );
}
