'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Clock, Check } from 'lucide-react';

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

interface DoctorCardProps {
  doc: Doctor;
  onViewProfile: (doc: Doctor) => void;
  onBookSlot: (doc: Doctor) => void;
}

export const DoctorCard = React.forwardRef<HTMLDivElement, DoctorCardProps>(
  ({ doc, onViewProfile, onBookSlot }, ref) => {
    return (
      <motion.div 
        ref={ref}
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-slate-200/60 p-8 rounded-3xl hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
      >
      <div>
        <div 
          onClick={() => onViewProfile(doc)}
          className="relative w-full h-[280px] rounded-3xl overflow-hidden border border-slate-100 bg-slate-50 cursor-pointer mb-6 group-hover:shadow-md transition-all duration-500 shrink-0"
        >
          <Image 
            src={doc.avatar && doc.avatar.trim() !== "" ? doc.avatar : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=300&h=300&auto=format&fit=crop"} 
            alt={doc.name} 
            fill 
            className="object-cover transition-transform duration-500 group-hover:scale-105" 
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 right-4 z-10">
            <span className="inline-block text-[10px] font-extrabold bg-blue-600/95 text-white backdrop-blur-sm px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
              Active Slot
            </span>
          </div>
          <div className="absolute bottom-4 right-4 bg-emerald-500 text-white rounded-full p-1.5 border-2 border-white shadow-md">
            <Check className="w-3.5 h-3.5" />
          </div>
        </div>

        <h4 
          onClick={() => onViewProfile(doc)}
          className="text-xl font-extrabold text-slate-900 font-outfit tracking-tight hover:text-blue-600 cursor-pointer transition duration-200"
        >
          {doc.name}
        </h4>
        <p className="text-blue-600 text-xs font-bold uppercase tracking-widest mt-1 mb-2">{doc.specialty}</p>
        <p className="text-slate-500 text-xs font-medium leading-relaxed mb-6">{doc.details}</p>
      </div>
      
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div className="text-xs text-slate-600 flex items-center gap-1.5 font-semibold">
          <Clock className="w-3.5 h-3.5 text-blue-500" /> {doc.timings}
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => onViewProfile(doc)}
            className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80 font-bold text-sm py-3 px-4 rounded-2xl transition duration-200 text-center cursor-pointer hover:shadow-sm"
          >
            View Profile
          </button>
          <button 
            onClick={() => onBookSlot(doc)}
            className="flex-1 bg-blue-600 text-white font-black text-sm py-3 px-4 rounded-2xl hover:bg-blue-700 transition duration-200 shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer text-center"
          >
            Book Slot
          </button>
        </div>
      </div>
    </motion.div>
    );
  }
);

DoctorCard.displayName = 'DoctorCard';
