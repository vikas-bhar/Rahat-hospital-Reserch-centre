'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Check, ChevronRight } from 'lucide-react';
import { specialties, doctors, slugify } from '@/lib/data';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSpecialty?: string;
  initialDoctor?: string;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({ 
  isOpen, 
  onClose, 
  initialSpecialty = '', 
  initialDoctor = '' 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    specialty: initialSpecialty,
    doctor: initialDoctor,
    date: '',
    timeSlot: 'Morning',
    service: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSubmitting(false);
    setFormSubmitted(true);
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      specialty: initialSpecialty,
      doctor: initialDoctor,
      date: '',
      timeSlot: 'Morning',
      service: ''
    });
    setFormSubmitted(false);
  };

  const normalizeSpecialty = (str: string) => {
    if (!str) return '';
    return str.toLowerCase().replace(/[^\w ]+/g, '').trim();
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-50 inline-block w-full max-w-lg p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
            >
              <button 
                onClick={() => {
                  onClose();
                  handleResetForm();
                }}
                className="absolute top-6 right-6 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>

              {!formSubmitted ? (
                <div>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 font-outfit">Book Appointment</h3>
                      <p className="text-xs text-slate-500">Pick details and submit slot details instantly</p>
                    </div>
                  </div>

                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Your Full Name</label>
                      <input 
                        type="text" 
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. Rahul Sharma" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mobile Phone</label>
                        <input 
                          type="tel" 
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+91 XXXXX XXXXX" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Email (Optional)</label>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="name@gmail.com" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Select Clinical Specialty</label>
                      <select 
                        name="specialty"
                        required
                        value={formData.specialty}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      >
                        <option value="">-- Select Specialty --</option>
                        {specialties.map((s, idx) => (
                          <option key={idx} value={s.title}>{s.title}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Service</label>
                      <select 
                        name="service"
                        required
                        value={formData.service}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      >
                        <option value="">Select Service</option>
                        <option value="General Consultation">General Consultation</option>
                        <option value="Check-up">Check-up</option>
                        <option value="Follow-up">Follow-up</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Choose Doctor</label>
                      <select 
                        name="doctor"
                        required
                        value={formData.doctor}
                        onChange={handleInputChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      >
                        <option value="">-- Select Consultant --</option>
                        {doctors
                          .filter(d => normalizeSpecialty(d.specialty) === normalizeSpecialty(formData.specialty) || formData.specialty === '')
                          .map((doc, idx) => (
                            <option key={idx} value={doc.name}>{doc.name} ({doc.details.split('|')[1]?.trim() || doc.specialty})</option>
                          ))
                        }
                        <option value="Any Specialist">Any On-Duty Consultant</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Appointment Date</label>
                        <input 
                          type="date" 
                          name="date"
                          required
                          min={new Date().toISOString().split('T')[0]}
                          value={formData.date}
                          onChange={handleInputChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Preferred Timing</label>
                        <select 
                          name="timeSlot"
                          value={formData.timeSlot}
                          onChange={handleInputChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        >
                          <option value="Morning">Morning (9:00 AM - 12:00 PM)</option>
                          <option value="Afternoon">Afternoon (1:00 PM - 4:00 PM)</option>
                          <option value="Evening">Evening (5:00 PM - 8:00 PM)</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-4 rounded-xl text-sm transition shadow-md shadow-blue-100 mt-6 flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          Processing Slot Request...
                        </>
                      ) : (
                        <>
                          Confirm Appointment <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6 space-y-4"
                >
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-emerald-50">
                    <Check className="w-8 h-8 font-black" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 font-outfit">Appointment Submitted!</h3>
                  <div className="bg-slate-50 border p-5 rounded-2xl text-left space-y-2 text-sm max-w-sm mx-auto">
                    <p className="text-slate-500">A verification SMS has been sent to <span className="font-bold text-slate-900">{formData.phone}</span>. Please review details:</p>
                    <div className="pt-2 space-y-1 border-t border-slate-200/60 text-xs">
                      <p><span className="text-slate-400 font-bold uppercase">PATIENT:</span> {formData.name}</p>
                      <p><span className="text-slate-400 font-bold uppercase">SPECIALTY:</span> {formData.specialty}</p>
                      <p><span className="text-slate-400 font-bold uppercase">SERVICE:</span> {formData.service}</p>
                      <p><span className="text-slate-400 font-bold uppercase">DOCTOR:</span> {formData.doctor || 'Any Specialist'}</p>
                      <p><span className="text-slate-400 font-bold uppercase">DATE & SLOT:</span> {formData.date} ({formData.timeSlot})</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 pt-2 leading-relaxed">
                    Our OPD administration desk will confirm the finalized token number within 15 minutes. No diagnostic fee is required beforehand.
                  </p>
                  <button 
                    onClick={() => {
                      onClose();
                      handleResetForm();
                    }}
                    className="bg-blue-600 text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-blue-700 transition inline-block shadow-md"
                  >
                    Done, Close Panel
                  </button>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
