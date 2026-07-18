'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Star, Users, Clock } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { DoctorCard } from '@/components/DoctorCard';
import { AppointmentModal } from '@/components/AppointmentModal';
import { DoctorDetailsModal } from '@/components/DoctorDetailsModal';
import { RaahatLogo } from '@/app/components/RaahatLogo';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { doctors, specialties, slugify, normalizeSpecialty, normalizeDoctorName } from '@/lib/data';

interface DepartmentClientProps {
  slug: string;
}

export default function DepartmentClient({ slug }: DepartmentClientProps) {
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [appointmentInitialData, setAppointmentInitialData] = useState({ specialty: '', doctor: '' });
  const [dynamicDoctors, setDynamicDoctors] = useState<any[]>([]);

  const department = specialties.find(s => slugify(s.title) === slug);

  useEffect(() => {
    // Sync with Firestore doctors collection for dynamic real-time data
    const qDoctors = query(collection(db, 'doctors'), orderBy('createdAt', 'asc'));
    const unsubscribeDoctors = onSnapshot(qDoctors, (snapshot) => {
      if (!snapshot.empty) {
        const fetchedDocs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setDynamicDoctors(fetchedDocs);
      }
    }, (error) => {
      console.warn("Firestore doctors subscription failed in Department page.", error);
    });

    return () => {
      unsubscribeDoctors();
    };
  }, []);

  if (!department) return null;

  const displayDoctors = (() => {
    const raw = dynamicDoctors.length > 0 ? dynamicDoctors : doctors;
    const seen = new Set<string>();
    return raw.filter(d => {
      if (!d || !d.name) return false;
      const key = normalizeDoctorName(d.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(d => {
      // Find matching static doctor to ensure the avatar is always high quality and synced
      const staticDoc = doctors.find(sd => normalizeDoctorName(sd.name) === normalizeDoctorName(d.name));
      if (staticDoc) {
        return {
          ...d,
          avatar: staticDoc.avatar
        };
      }
      return d;
    });
  })();

  const filteredDoctors = displayDoctors.filter(doc => 
    normalizeSpecialty(doc.specialty) === normalizeSpecialty(department.title)
  );

  const handleBookSlot = (doc: any) => {
    setAppointmentInitialData({ specialty: doc.specialty, doctor: doc.name });
    setIsAppointmentModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <RaahatLogo className="w-10 h-10 group-hover:scale-105 transition-transform" />
            <div className="hidden sm:block">
              <h1 className="text-lg font-black text-slate-900 leading-none tracking-tighter">RAAHAT</h1>
              <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">Hospital & Diagnostics</p>
            </div>
          </Link>

          <Link 
            href="/" 
            className="text-slate-600 hover:text-blue-600 font-bold text-sm flex items-center gap-1.5 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-20 pb-24 overflow-hidden">
          <div className="absolute inset-0 bg-white z-0">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-3xl -mr-64 -mt-64 opacity-60"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-50/50 rounded-full blur-3xl -ml-48 -mb-48 opacity-40"></div>
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center h-auto py-8 md:py-12"
            >
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6 ${department.color}`}>
                <department.icon className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">{department.title}</span>
              </div>
              <h1 
                className="text-4xl md:text-6xl font-black text-slate-900 font-outfit tracking-tight mb-6"
              >
                {department.title} Department
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                {department.desc} Our specialists combine years of clinical expertise with advanced diagnostic technology to provide world-class patient outcomes.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Doctors Grid */}
        <section className="px-6 pb-24">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-slate-200 pb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900 font-outfit tracking-tight">Meet Our Specialists</h2>
                <p className="text-slate-500 text-sm mt-1">Highly qualified consultants dedicated to your wellness.</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  Available Now
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  Top Rated
                </div>
              </div>
            </div>

            {filteredDoctors.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDoctors.map((doc, i) => (
                  <DoctorCard 
                    key={doc.id || doc.name} 
                    doc={doc} 
                    onViewProfile={setSelectedDoctor} 
                    onBookSlot={handleBookSlot} 
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-20 text-center">
                <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No consultants listed yet</h3>
                <p className="text-slate-500 mt-2">Please contact our helpdesk for manual appointment booking.</p>
                <Link 
                  href="/#contact" 
                  className="mt-6 inline-flex items-center gap-2 bg-slate-900 text-white font-bold px-6 py-3 rounded-full hover:bg-slate-800 transition"
                >
                  Contact Support
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Services / Tech Section */}
        <section className="px-6 py-24 bg-slate-900 text-white rounded-[3rem] mx-6 mb-24 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl -mr-80 -mt-80"></div>
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <span className="inline-block bg-blue-500/20 text-blue-300 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-blue-500/20">
                  Infrastructure
                </span>
                <h2 className="text-3xl md:text-5xl font-black font-outfit tracking-tight mb-6">
                  World-Class Clinical Support
                </h2>
                <p className="text-slate-400 leading-relaxed mb-8 text-lg">
                  Every procedure and consultation is backed by high-precision diagnostics and round-the-clock intensive care units.
                </p>
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Diagnostic Tech', val: 'Digital X-Ray & USG' },
                    { label: 'Care Model', val: 'Patient-Centric' },
                    { label: 'Laboratory', val: '24/7 Fully Automated' },
                    { label: 'Safety', val: 'Protocol Driven' }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1">
                      <p className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest">{stat.label}</p>
                      <p className="text-lg font-bold text-white">{stat.val}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative h-[400px] rounded-3xl overflow-hidden group">
                <Image 
                  src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=800&h=600&auto=format&fit=crop" 
                  alt="Clinical Environment"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-12 bg-white border-t border-slate-100 text-center">
        <RaahatLogo className="w-12 h-12 mx-auto mb-4 opacity-50 grayscale" />
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">© 2026 Raahat Multispeciality Hospital</p>
      </footer>

      {/* Modals */}
      <DoctorDetailsModal 
        doctor={selectedDoctor} 
        onClose={() => setSelectedDoctor(null)} 
        onBookAppointment={(doc) => {
          setSelectedDoctor(null);
          handleBookSlot(doc);
        }} 
      />
      
      <AppointmentModal 
        isOpen={isAppointmentModalOpen} 
        onClose={() => setIsAppointmentModalOpen(false)} 
        initialSpecialty={appointmentInitialData.specialty}
        initialDoctor={appointmentInitialData.doctor}
      />
    </div>
  );
}
