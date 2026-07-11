'use client';

import { motion } from 'motion/react';
import {
  Heart,
  ShieldCheck,
  Award,
  Lightbulb,
  UserCheck,
  ClipboardList,
  Users,
  Stethoscope,
  Eye,
  TrendingUp,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ArrowRight,
  Clock,
  Activity
} from 'lucide-react';
import { hospitalInfo, departments } from './data';
import Image from 'next/image';

import { Logo } from '@/components/Logo';

const iconMap: Record<string, React.ElementType> = {
  Heart,
  ShieldCheck,
  Award,
  Lightbulb,
  UserCheck,
  ClipboardList,
  Users,
  Stethoscope,
  Eye,
  TrendingUp,
};

export default function HospitalLandingPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Top Banner */}
      <div className="bg-blue-900 text-white text-sm py-2 px-4 md:px-8 flex flex-col sm:flex-row justify-between items-center z-50 relative">
        <div className="flex items-center space-x-6">
          <a href={`tel:${hospitalInfo.contact.phone}`} className="flex items-center hover:text-blue-200 transition-colors">
            <Phone className="w-4 h-4 mr-2" />
            {hospitalInfo.contact.phone}
          </a>
          <a href={`mailto:${hospitalInfo.contact.email}`} className="flex items-center hover:text-blue-200 transition-colors hidden sm:flex">
            <Mail className="w-4 h-4 mr-2" />
            {hospitalInfo.contact.email}
          </a>
        </div>
        <div className="flex items-center mt-2 sm:mt-0">
          <Activity className="w-4 h-4 mr-2 text-red-400" />
          <span className="font-medium">24/7 Emergency Services Available</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Logo className="w-16 h-auto mr-3" />
            <h1 className="font-display font-bold text-xl md:text-2xl text-slate-900 tracking-tight leading-none">
              Raahat Hospital <br className="hidden md:block" />
              <span className="text-blue-600 text-sm md:text-base font-semibold">& Research Centre</span>
            </h1>
          </div>
          <div className="hidden md:flex space-x-8">
            <a href="#about" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">About</a>
            <a href="#departments" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Specialties & Doctors</a>
            <a href="#values" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Our Values</a>
            <a href="#contact" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Contact</a>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 lg:pt-40 lg:pb-48 overflow-hidden min-h-[600px] flex items-center">
          <div className="absolute inset-0 z-0">
            <Image 
              src="/raahat-hospital-main.jpg" 
              alt="Raahat Hospital Main Building" 
              fill 
              className="object-cover object-center w-full h-full sepia-[.1]"
              priority
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#e6f4fa]/95 via-[#e6f4fa]/85 to-[#e6f4fa]/60 z-10" />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white text-[#0066ff] font-semibold text-sm mb-8 border border-blue-100 shadow-sm">
                  <Heart className="w-4 h-4 mr-2" />
                  ACCREDITED MULTISPECIALITY CARE
                </div>
                <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-[#0a192f] tracking-tight leading-tight mb-6">
                  Compassion.<br />
                  <span className="text-[#0088ff]">Innovation.</span><br />
                  Excellence in<br />Healthcare.
                </h2>
                <p className="text-lg md:text-xl text-slate-700 mb-10 max-w-2xl leading-relaxed">
                  Delivering advanced, patient-centered healthcare with experienced specialists, modern medical technology and compassionate care for every stage of life.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-4">
                  <a 
                    href="#departments" 
                    className="inline-flex justify-center items-center px-8 py-4 bg-[#0066ff] text-white rounded-full font-semibold shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    Book Appointment
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                  <a 
                    href="#departments" 
                    className="inline-flex justify-center items-center px-8 py-4 bg-white text-slate-800 border border-slate-200 rounded-full font-semibold shadow-sm hover:bg-slate-50 transition-all duration-200"
                  >
                    Meet Our Doctors
                  </a>
                  <a 
                    href={`tel:${hospitalInfo.contact.phone}`}
                    className="inline-flex justify-center items-center px-8 py-4 bg-[#0a192f] text-white rounded-full font-semibold shadow-sm hover:bg-slate-800 transition-all duration-200"
                  >
                    <Phone className="w-5 h-5 mr-2" />
                    Emergency
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-8 mt-16 pt-10 border-t border-[#0a192f]/10 max-w-2xl">
                  <div>
                    <div className="text-4xl font-serif font-bold text-[#0a192f] mb-2">25+</div>
                    <div className="text-xs sm:text-sm font-semibold tracking-wider text-slate-500 uppercase">Years of Care</div>
                  </div>
                  <div>
                    <div className="text-4xl font-serif font-bold text-[#0a192f] mb-2">40+</div>
                    <div className="text-xs sm:text-sm font-semibold tracking-wider text-slate-500 uppercase">Specialist Doctors</div>
                  </div>
                  <div>
                    <div className="text-4xl font-serif font-bold text-[#0a192f] mb-2">10+</div>
                    <div className="text-xs sm:text-sm font-semibold tracking-wider text-slate-500 uppercase">Departments</div>
                  </div>
                  <div>
                    <div className="text-4xl font-serif font-bold text-[#0a192f] mb-2">24&times;7</div>
                    <div className="text-xs sm:text-sm font-semibold tracking-wider text-slate-500 uppercase">Emergency Care</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section id="about" className="py-20 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="bg-blue-50 rounded-3xl p-10 md:p-12 border border-blue-100 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Eye className="w-32 h-32 text-blue-600" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-3xl font-display font-bold text-slate-900 mb-4">Our Vision</h3>
                  <p className="text-lg text-slate-700 leading-relaxed font-medium mb-4">
                    A trusted, patient-first multi-specialty institution.
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {hospitalInfo.vision}
                  </p>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-slate-50 rounded-3xl p-10 md:p-12 border border-slate-200 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Heart className="w-32 h-32 text-slate-600" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-3xl font-display font-bold text-slate-900 mb-4">Our Mission</h3>
                  <p className="text-lg text-slate-700 leading-relaxed font-medium mb-4">
                    Healthcare rooted in compassion.
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {hospitalInfo.mission}
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Core Values & Commitments */}
        <section id="values" className="py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-6">What our mission looks like in practice</h2>
              <p className="text-lg text-slate-600">
                Ten principles that guide every decision and commitment we make towards our patients and community.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 mb-20">
              {hospitalInfo.coreValues.map((value, idx) => {
                const Icon = iconMap[value.icon] || Heart;
                return (
                  <motion.div 
                    key={value.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center hover:shadow-md hover:border-blue-100 transition-all"
                  >
                    <div className="w-12 h-12 mx-auto bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="font-semibold text-slate-800">{value.name}</h4>
                  </motion.div>
                )
              })}
            </div>

            <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200">
              <h3 className="text-2xl font-display font-bold text-slate-900 mb-8 text-center">Our Commitments</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
                {hospitalInfo.commitments.map((commitment, idx) => (
                  <div key={idx} className="flex items-start">
                    <div className="mt-1 w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 mr-4">
                      <ShieldCheck className="w-3 h-3" />
                    </div>
                    <p className="text-slate-700">{commitment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Doctors Directory */}
        <section id="departments" className="py-24 bg-white border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-6">Our Medical Experts</h2>
              <p className="text-lg text-slate-600">
                Meet our highly qualified team of experienced doctors and specialists dedicated to your well-being.
              </p>
            </motion.div>

            <div className="space-y-16">
              {departments.map((dept, idx) => (
                <div key={dept.name}>
                  <div className="flex items-center mb-8 border-b border-slate-100 pb-4">
                    <h3 className="text-2xl font-display font-bold text-slate-800 flex-grow">{dept.name}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {dept.doctors.map((doctor, docIdx) => (
                      <motion.div 
                        key={doctor.name}
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: docIdx * 0.1 }}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-blue-200 transition-all flex flex-col h-full"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="text-xl font-bold text-slate-900">{doctor.name}</h4>
                            <p className="text-blue-600 font-medium mt-1">{doctor.title}</p>
                          </div>
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-slate-400 flex-shrink-0">
                            <UserCheck className="w-5 h-5" />
                          </div>
                        </div>
                        
                        <div className="space-y-3 mt-4 flex-grow">
                          <div className="flex items-start text-sm text-slate-600">
                            <Award className="w-4 h-4 mr-3 mt-0.5 text-slate-400 flex-shrink-0" />
                            <span>{doctor.qualifications}</span>
                          </div>
                          
                          {doctor.experience && (
                            <div className="flex items-start text-sm text-slate-600">
                              <TrendingUp className="w-4 h-4 mr-3 mt-0.5 text-slate-400 flex-shrink-0" />
                              <span>{doctor.experience}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center text-sm font-medium text-slate-700 bg-white p-3 rounded-xl">
                          <Clock className="w-4 h-4 mr-2 text-blue-500" />
                          {doctor.schedule}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center mb-6">
                <div className="bg-white rounded-xl p-1 mr-4 inline-block">
                  <Logo className="w-16 h-auto" />
                </div>
                <h2 className="font-display font-bold text-2xl text-white tracking-tight">
                  Raahat Hospital
                </h2>
              </div>
              <p className="text-slate-400 max-w-sm mb-6 leading-relaxed">
                {hospitalInfo.tagline} We are committed to clinical excellence, compassionate care, and medical innovation.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-6">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#values" className="hover:text-white transition-colors">Core Values</a></li>
                <li><a href="#departments" className="hover:text-white transition-colors">Departments & Doctors</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-6">Contact Us</h4>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <Phone className="w-5 h-5 mr-3 text-blue-400 flex-shrink-0" />
                  <a href={`tel:${hospitalInfo.contact.phone}`} className="hover:text-white transition-colors">
                    {hospitalInfo.contact.phone}
                  </a>
                </li>
                <li className="flex items-start">
                  <Mail className="w-5 h-5 mr-3 text-blue-400 flex-shrink-0" />
                  <a href={`mailto:${hospitalInfo.contact.email}`} className="hover:text-white transition-colors">
                    {hospitalInfo.contact.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-slate-800 text-sm text-slate-500 flex flex-col md:flex-row justify-between items-center">
            <p>&copy; {new Date().getFullYear()} Raahat Hospital and Research Centre. All rights reserved.</p>
            <p className="mt-4 md:mt-0 flex items-center">
              Designed with <Heart className="w-4 h-4 mx-1 text-red-500" /> for patient care
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
