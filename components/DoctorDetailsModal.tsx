'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import Image from 'next/image';

interface Doctor {
  id?: string;
  name: string;
  specialty: string;
  details: string;
  avatar: string;
  bio: string;
  education: string;
  experience: string;
  reviews: string;
  timings: string;
}

interface DoctorDetailsModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  onBookAppointment: (doctor: Doctor) => void;
}

export const DoctorDetailsModal: React.FC<DoctorDetailsModalProps> = ({ doctor, onClose, onBookAppointment }) => {
  return (
    <AnimatePresence>
      {doctor && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-0"
            ></motion.div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-50 inline-block w-full max-w-lg p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
            >
              <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                  <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-3xl overflow-hidden border-4 border-slate-50 shadow-md bg-slate-50 flex-shrink-0">
                    <Image 
                      src={doctor.avatar} 
                      alt={doctor.name} 
                      fill 
                      className="object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="pt-2">
                    <h3 className="text-2xl font-black text-slate-900 font-outfit">{doctor.name}</h3>
                    <p className="text-blue-600 text-xs font-bold tracking-widest uppercase mt-0.5">{doctor.specialty}</p>
                    <p className="text-slate-500 text-xs mt-1">{doctor.details.split('|')[0]}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">About Doctor</h5>
                    <p className="text-sm text-slate-600 leading-relaxed">{doctor.bio}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Education</h5>
                      <p className="text-xs text-slate-700 leading-tight font-semibold">{doctor.education}</p>
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Experience</h5>
                      <p className="text-xs text-slate-700 leading-tight font-semibold">{doctor.experience}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">OPD Hours</h5>
                      <p className="text-xs text-slate-700 leading-tight font-semibold">{doctor.timings}</p>
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Satisfaction</h5>
                      <p className="text-xs text-emerald-600 leading-tight font-semibold">{doctor.reviews}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex gap-3">
                  <button 
                    onClick={onClose}
                    className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition text-sm text-center"
                  >
                    Dismiss Bio
                  </button>
                  <button 
                    onClick={() => onBookAppointment(doctor)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl transition text-sm text-center shadow-md shadow-blue-100"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
