'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { RaahatLogo } from './components/RaahatLogo';
import Image from 'next/image';
import hospitalBuildingExterior from '../src/assets/images/hospital_building_exterior_1783836010507.jpg';
import raahatHospitalBuilding from '../src/assets/images/raahat_hospital_building_1784042731776.jpg';
import healthcareExcellenceAward from '../src/assets/images/healthcare_excellence_award_1783931161840.jpg';
import raahatMedicalLogo from '../src/assets/images/raahat_medical_logo_1783931445903.jpg';
import { 
  Heart, 
  Stethoscope, 
  Users, 
  Calendar, 
  Phone, 
  ChevronRight, 
  MapPin, 
  Mail, 
  Award, 
  Clock,
  Activity,
  Sparkles,
  Baby,
  Eye,
  Layers,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  Menu,
  X,
  ChevronDown,
  Check,
  Droplets,
  Scissors,
  PhoneCall,
  Clock3,
  ExternalLink,
  Brain,
  FlaskConical,
  Pill,
  Syringe,
  Truck,
  Ear
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Specialized department structures with custom visual attributes
const specialties = [
  { 
    icon: Stethoscope, 
    title: '🏥 Medicine', 
    desc: 'General medicine, chronic disease management, diabetes and wellness care.',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    accent: 'bg-blue-600'
  },
  { 
    icon: Activity, 
    title: '🦴 Orthopedics', 
    desc: 'Comprehensive bone, joint, spine diagnostics and complex trauma care.',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    accent: 'bg-amber-600'
  },
  { 
    icon: Scissors, 
    title: '✂️ General & Endo-Laparoscopic Surgery', 
    desc: 'Minimally invasive keyhole procedures and general surgeries.',
    color: 'bg-red-50 text-red-700 border-red-200',
    accent: 'bg-red-600'
  },
  { 
    icon: Baby, 
    title: '👶 Pediatrics & Neonatology', 
    desc: 'Newborn care, infant wellness, and pediatric critical support.',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    accent: 'bg-rose-500'
  },
  { 
    icon: HeartHandshake, 
    title: '🤰 Gynecology & Obstetrics', 
    desc: 'Full-spectrum women\'s wellness, advanced maternity, and obstetric care.',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    accent: 'bg-purple-600'
  },
  { 
    icon: Droplets, 
    title: '💧 Urology', 
    desc: 'Expert care for kidney, bladder, prostate, and urinary disorders.',
    color: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accent: 'bg-cyan-600'
  },
  { 
    icon: Scissors, 
    title: 'General Surgery', 
    desc: 'Surgical interventions for major systemic diseases and trauma.',
    color: 'bg-red-50 text-red-700 border-red-200',
    accent: 'bg-red-600'
  },
  { 
    icon: Brain, 
    title: '🧠 Neurology', 
    desc: 'Advanced diagnosis and therapies for brain, nerve, and spinal disorders.',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accent: 'bg-indigo-600'
  },
  { 
    icon: Brain, 
    title: '🧠💬 Neuropsychiatry', 
    desc: 'Dual care for interrelated neurological conditions and mental health.',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    accent: 'bg-violet-600'
  },
  { 
    icon: Eye, 
    title: '👁️ Ophthalmology', 
    desc: 'Comprehensive vision correction, cataract surgeries, and retina care.',
    color: 'bg-teal-50 text-teal-700 border-teal-200',
    accent: 'bg-teal-600'
  },
  { 
    icon: Ear, 
    title: '👂👃🗣️ ENT', 
    desc: 'Advanced ear, nose, throat, head and neck therapies.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-600'
  },
  { 
    icon: FlaskConical, 
    title: '🔬 Pathology', 
    desc: 'Advanced diagnostic screening, laboratory analyses, and comprehensive histopathology services.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accent: 'bg-emerald-600'
  }
];

// Rich doctor profiles with biographies and patient feedback
const doctors = [
  { 
    name: 'Dr. Ariful Hoque', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD | Consultant Medicine Specialist · 10+ Years',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Ariful Hoque is a senior Consultant General Medicine Specialist with over a decade of medical experience in adult diagnosis, chronic disease prevention, systemic treatments, and clinical emergencies.',
    education: 'MBBS, MD (General Medicine)',
    experience: 'Over 10 years of experience',
    reviews: '98% Patient Satisfaction (850+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Ashif Ikbal', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD, PGT | Diabetes Specialist · 5+ Years',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Ashif Ikbal is a highly specialized Consultant Medicine and Diabetes Specialist. With post-graduate training in Diabetics Management, he delivers patient-centered diabetic diagnostic, therapeutic, and glycemic care plans.',
    education: 'MBBS, MD, PGT (Diabetes Management)',
    experience: 'Over 5 years of experience',
    reviews: '99% Patient Approval (410+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Rimli Kaushik Barua', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD | Consultant Medicine Specialist · 8+ Years',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Rimli Kaushik Barua is a dedicated Consultant Medicine Specialist, focused on treating acute and chronic internal diseases, metabolic syndromes, and patient-first clinical diagnostics.',
    education: 'MBBS, MD',
    experience: 'Over 8 years of experience',
    reviews: '97% Patient Trust (290+ Reviews)',
    timings: 'Monday to Sunday'
  },
  { 
    name: 'Dr. Nipuni CH', 
    specialty: '🦴 Orthopedics', 
    details: 'MBBS, MS | Consultant Orthopedic Surgeon',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Nipuni CH is an expert Orthopedic Surgeon with deep proficiency in bone, joint, spine diagnostics, complex trauma relief, arthritis care, and innovative surgical interventions.',
    education: 'MBBS, MS (Orthopedics)',
    experience: 'Over 8 years of experience',
    reviews: '98% Patient Approval (340+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Husni Mubarak Akand', 
    specialty: '✂️ General & Endo-Laparoscopic Surgery', 
    details: 'MBBS, MS, FMS | Endo-Laparoscopic Surgeon',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Husni Mubarak Akand is an outstanding Endo-Laparoscopic Surgeon, focused on minimally invasive surgeries, gallbladder laparoscopy, hernia treatments, and high-precision keyhole operations.',
    education: 'MBBS, MS, FMS',
    experience: 'Over 10 years of experience',
    reviews: '99% Patient Satisfaction (210+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Nur Yeasin', 
    specialty: '👶 Pediatrics & Neonatology', 
    details: 'MBBS, DCH | Pediatrician & Neonatologist',
    avatar: 'https://images.unsplash.com/photo-1582750433449-64c656df1a8b?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Nur Yeasin is a caring child healthcare specialist specializing in neonatal intensive care, routine pediatric immunizations, developmental milestones, and expert childhood therapies.',
    education: 'MBBS, DCH',
    experience: 'Over 6 years of experience',
    reviews: '98% Happy Families (280+ Reviews)',
    timings: 'Monday to Sunday'
  },
  { 
    name: 'Dr. Nazrul Islam', 
    specialty: '🤰 Gynecology & Obstetrics', 
    details: 'MBBS, MS, DGO | Consultant Gynecologist',
    avatar: 'https://images.unsplash.com/photo-1605684954278-9f17d26ae30b?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Nazrul Islam is a Consultant Gynecologist specializing in advanced maternity, obstetric care, and women’s wellness services.',
    education: 'MBBS, MS, DGO',
    experience: 'Over 12 years of experience',
    reviews: '99% Patient Approval (550+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. S.M.A. Zakaria', 
    specialty: '🤰 Gynecology & Obstetrics', 
    details: 'MBBS, MS (O&G) | Consultant Gynecologist Obstetrician',
    avatar: 'https://images.unsplash.com/photo-1584432810601-6c7f27d2362b?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. S.M.A. Zakaria is a Consultant Gynecologist and Obstetrician offering comprehensive women’s health services and compassionate care.',
    education: 'MBBS, MS (O&G)',
    experience: 'Over 10 years of experience',
    reviews: '97% Positive Feedback (400+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Noushim Akram Huda', 
    specialty: '💧 Urology', 
    details: 'MBBS, MS, MCh | Consultant Urology Specialist',
    avatar: 'https://images.unsplash.com/photo-1637059824899-a441006a6875?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Noushim Akram Huda is a Consultant Urology Specialist focused on kidney, bladder, prostate, and urinary disorders.',
    education: 'MBBS, MS, MCh',
    experience: 'Over 8 years of experience',
    reviews: '98% Success Rate (180+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Asif Afsar', 
    specialty: '🔪 General Surgery', 
    details: 'MBBS, MS | Consultant General Surgeon',
    avatar: 'https://images.unsplash.com/photo-1618498082410-b4aa22193b38?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Asif Afsar is a highly skilled Consultant General Surgeon specializing in surgical critical care, gastrointestinal tract surgeries, and major trauma operations with post-surgical guidance.',
    education: 'MBBS, MS',
    experience: 'Over 9 years of experience',
    reviews: '96% Patient Trust (220+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Khursid Alam', 
    specialty: '🧠 Neurology', 
    details: 'MBBS, MS | Consultant Neurologist',
    avatar: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Khursid Alam is a Consultant Neurologist with expertise in diagnosing and managing complex brain, nerve, and spinal disorders.',
    education: 'MBBS, MS',
    experience: 'Over 8 years of experience',
    reviews: '99% Patient Satisfaction (310+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Nivedita Chauhan', 
    specialty: '🧠💬 Neuropsychiatry', 
    details: 'MBBS, MD | Neuropsychiatry Specialist',
    avatar: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Nivedita Chauhan is an expert in Neuropsychiatry, dedicated to diagnosing and treating interrelated neurological and mental health conditions.',
    education: 'MBBS, MD (Neuropsychiatry)',
    experience: 'Over 7 years of experience',
    reviews: '98% Patient Trust (190+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Minhaz Uddin Ahmed', 
    specialty: '👁️ Ophthalmology', 
    details: 'MBBS, MS | Consultant Ophthalmology Specialist',
    avatar: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Minhaz Uddin Ahmed is an esteemed Ophthalmology Specialist specializing in advanced eye surgeries, cataract extractions, glaucoma treatments, and vision rehabilitation.',
    education: 'MBBS, MS (Ophthalmology)',
    experience: 'Over 9 years of experience',
    reviews: '97% Clear Vision Success (250+ Reviews)',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Mohd Abdul Halim', 
    specialty: '👂👃🗣️ ENT', 
    details: 'MBBS | Consultant ENT Specialist',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=300&h=300&auto=format&fit=crop',
    bio: 'Dr. Mohd Abdul Halim is a skilled Ear, Nose, and Throat (ENT) Specialist, dedicated to treating auditory disorders, nasal infections, throat issues, and neck-related diagnostic concerns.',
    education: 'MBBS',
    experience: 'Over 6 years of experience',
    reviews: '98% Patient Satisfaction (160+ Reviews)',
    timings: 'Monday to Saturday'
  },
  {
    name: 'Dr. Sudipta Das',
    specialty: '🔬 Pathology',
    details: 'MD | Consultant Pathologist',
    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dr. Sudipta Das is a highly precise and experienced Consultant Pathologist, dedicated to high-quality laboratory medicine, accurate histopathology, and comprehensive clinical diagnostics.',
    education: 'MD (Pathology)',
    experience: 'Over 10 years of experience',
    reviews: '100% Laboratory Accuracy (1200+ Reports)',
    timings: 'Monday to Saturday'
  },
  {
    name: 'Dr. Pranjal Borah',
    specialty: '🏥 Medicine',
    details: 'MBBS, MD | Internal Medicine · 12+ Years',
    avatar: 'https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Specialist in complex internal medicine cases and holistic patient care.',
    education: 'MBBS, MD',
    experience: '12 Years',
    reviews: '98% Positive',
    timings: 'Mon-Sat'
  },
  {
    name: 'Dr. Rajesh Kalita',
    specialty: '🦴 Orthopedics',
    details: 'MBBS, MS | Joint Replacement Specialist',
    avatar: 'https://images.unsplash.com/photo-1612531388446-991451f16f98?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Expert in arthroscopy and total joint replacements.',
    education: 'MBBS, MS',
    experience: '15 Years',
    reviews: '99% Success Rate',
    timings: 'Mon-Fri'
  },
  {
    name: 'Dr. Amit Sharma',
    specialty: '🦴 Orthopedics',
    details: 'MBBS, MS | Spine Surgeon',
    avatar: 'https://images.unsplash.com/photo-1622902046580-2b47f47f0871?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Dedicated to minimally invasive spine surgeries.',
    education: 'MBBS, MS',
    experience: '10 Years',
    reviews: '97% Positive',
    timings: 'Tue-Sat'
  },
  {
    name: 'Dr. Deepa Talukdar',
    specialty: '👶 Pediatrics & Neonatology',
    details: 'MBBS, MD | Child Specialist',
    avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Focuses on child nutrition and growth monitoring.',
    education: 'MBBS, MD',
    experience: '9 Years',
    reviews: '98% Happy Kids',
    timings: 'Mon-Sun'
  },
  {
    name: 'Dr. Sarah Hussain',
    specialty: '🤰 Gynecology & Obstetrics',
    details: 'MBBS, MS | Infertility Specialist',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Expert in high-risk pregnancies and reproductive health.',
    education: 'MBBS, MS',
    experience: '11 Years',
    reviews: '99% Trust',
    timings: 'Mon-Sat'
  },
  {
    name: 'Dr. Vikram Seth',
    specialty: '💧 Urology',
    details: 'MBBS, MS, MCh | Robotic Urosurgeon',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Specialist in robotic-assisted urological procedures.',
    education: 'MBBS, MS, MCh',
    experience: '14 Years',
    reviews: '98% Precision',
    timings: 'Mon-Fri'
  },
  {
    name: 'Dr. Anjali Das',
    specialty: '👁️ Ophthalmology',
    details: 'MBBS, MS | Retina Specialist',
    avatar: 'https://images.unsplash.com/photo-1582750433449-64c656df1a8b?auto=format&fit=crop&w=300&h=300&q=80',
    bio: 'Expert in diabetic retinopathy and laser treatments.',
    education: 'MBBS, MS',
    experience: '12 Years',
    reviews: '97% Success',
    timings: 'Mon-Sat'
  }
];

// Our Dedicated Staff Gallery Images
const staffGalleryImages = [
  { title: 'Nursing Officers', desc: 'Our dedicated nursing staff providing compassionate bedside care and clinical support.', url: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=800&h=600&auto=format&fit=crop' },
  { title: 'Surgical Team', desc: 'Expert surgeons and OT technicians ensuring safety during complex procedures.', url: 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=800&h=600&auto=format&fit=crop' },
  { title: 'Emergency Staff', desc: 'First-response medical officers ready for life-saving interventions 24/7.', url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&h=600&auto=format&fit=crop' },
  { title: 'Lab Specialists', desc: 'Highly skilled pathologists and biochemists analyzing clinical samples with precision.', url: 'https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=800&h=600&auto=format&fit=crop' }
];

// Team Gallery Images (Infrastructure & Tech)
const teamGalleryImages = [
  {
    title: 'Advanced Diagnostic Infrastructure',
    role: 'Pharmacy & Medicine',
    category: 'Infrastructure',
    url: '/team-gallery/pharmacy.jpg',
    desc: 'High-tech pharmaceutical storage and 24/7 precision medicine dispensation systems.'
  },
  {
    title: 'Clinical Pathology & Cell Analysis',
    role: 'Laboratory Tech',
    category: 'Diagnostics',
    url: '/team-gallery/laboratory.jpg',
    desc: 'Cutting-edge microscopic and biochemical analyzers for cell-level diagnostic accuracy.'
  },
  {
    title: 'Advanced Life Support Systems',
    role: 'ICU Infrastructure',
    category: 'Clinical',
    url: '/team-gallery/icu.jpg',
    desc: 'Modern ICU patient monitoring, ventilators, and robotic critical care systems.'
  },
  {
    title: 'Rapid Emergency Response',
    role: 'Ambulance Services',
    category: 'Emergency',
    url: '/team-gallery/ambulance.jpg',
    desc: 'Advanced life-support ambulance fleet equipped for mobile critical interventions.'
  },
  {
    title: 'Digital Radiography Suite',
    role: 'X-Ray Facility',
    category: 'Diagnostics',
    url: '/team-gallery/xray.jpg',
    desc: 'High-precision digital X-ray systems for rapid skeletal and systemic imaging.'
  },
  {
    title: 'Next-Gen CT Imaging Center',
    role: 'CT Scan Facility',
    category: 'Diagnostics',
    url: '/team-gallery/ctscan.jpg',
    desc: 'Advanced helical CT scanners providing high-resolution cross-sectional diagnostics.'
  }
];

// Ten reasons families trust Raahat Hospital
const trustReasons = [
  {
    title: 'Experienced Specialists',
    desc: 'A trusted team of consultants across every major medical specialty.',
    icon: Award,
    color: 'bg-blue-50 text-blue-600'
  },
  {
    title: 'Modern Infrastructure',
    desc: 'Contemporary facilities designed for comfort, safety and healing.',
    icon: Activity,
    color: 'bg-emerald-50 text-emerald-600'
  },
  {
    title: 'Advanced Diagnostics',
    desc: 'In-house laboratory and imaging with fast, accurate reporting.',
    icon: Stethoscope,
    color: 'bg-indigo-50 text-indigo-600'
  },
  {
    title: 'Affordable Healthcare',
    desc: 'Transparent, ethical pricing that keeps quality care accessible.',
    icon: HeartHandshake,
    color: 'bg-pink-50 text-pink-600'
  },
  {
    title: 'Personalized Treatment',
    desc: 'Individual care plans built around each patient\'s unique needs.',
    icon: Users,
    color: 'bg-amber-50 text-amber-600'
  },
  {
    title: '24 × 7 Emergency Care',
    desc: 'Round-the-clock emergency response with a dedicated team.',
    icon: Phone,
    color: 'bg-rose-50 text-rose-600'
  },
  {
    title: 'Dedicated Patient Support',
    desc: 'A friendly team to help you at every step of your care journey.',
    icon: Heart,
    color: 'bg-teal-50 text-teal-600'
  },
  {
    title: 'Safe & Hygienic Environment',
    desc: 'Strict infection-control protocols across the entire hospital.',
    icon: ShieldCheck,
    color: 'bg-purple-50 text-purple-600'
  },
  {
    title: 'Digital Appointment System',
    desc: 'Book consultations online in under a minute.',
    icon: Calendar,
    color: 'bg-violet-50 text-violet-600'
  },
  {
    title: 'Compassionate Care',
    desc: 'Care delivered with warmth, dignity and respect.',
    icon: Sparkles,
    color: 'bg-sky-50 text-sky-600'
  }
];

// Hospital Services
const hospitalServices = [
  {
    title: "Emergency Care",
    desc: "24 × 7 emergency response with rapid triage.",
    icon: PhoneCall,
    color: "bg-red-50 text-red-600 border-red-100"
  },
  {
    title: "ICU",
    desc: "Modern intensive care with expert critical care team.",
    icon: Activity,
    color: "bg-blue-50 text-blue-600 border-blue-100"
  },
  {
    title: "Laboratory",
    desc: "In-house diagnostic laboratory with fast reporting.",
    icon: FlaskConical,
    color: "bg-teal-50 text-teal-600 border-teal-100"
  },
  {
    title: "Pharmacy",
    desc: "In-hospital pharmacy stocked with essentials & specialty drugs.",
    icon: Pill,
    color: "bg-emerald-50 text-emerald-600 border-emerald-100"
  },
  {
    title: "Radiology & Imaging",
    desc: "Digital X-Ray, USG and advanced imaging.",
    icon: Eye,
    color: "bg-indigo-50 text-indigo-600 border-indigo-100"
  },
  {
    title: "Ambulance",
    desc: "On-call ambulance service for emergencies.",
    icon: Truck,
    color: "bg-rose-50 text-rose-600 border-rose-100"
  },
  {
    title: "Health Check-up",
    desc: "Preventive check-up packages for every stage of life.",
    icon: Heart,
    color: "bg-pink-50 text-pink-600 border-pink-100"
  },
  {
    title: "Vaccination",
    desc: "Adult and child immunization programs.",
    icon: Syringe,
    color: "bg-amber-50 text-amber-600 border-amber-100"
  },
  {
    title: "Diabetes Care",
    desc: "Complete diabetes evaluation and long-term management.",
    icon: Stethoscope,
    color: "bg-cyan-50 text-cyan-600 border-cyan-100"
  },
  {
    title: "Surgery",
    desc: "General and endo-laparoscopic surgical care.",
    icon: Scissors,
    color: "bg-violet-50 text-violet-600 border-violet-100"
  },
  {
    title: "Women's Health",
    desc: "Full-spectrum obstetrics and gynecology services.",
    icon: HeartHandshake,
    color: "bg-purple-50 text-purple-600 border-purple-100"
  },
  {
    title: "Pediatric Care",
    desc: "Newborn, infant and child health services.",
    icon: Baby,
    color: "bg-rose-50 text-rose-600 border-rose-100"
  },
  {
    title: "Eye Care",
    desc: "Vision, cataract and retinal services.",
    icon: Eye,
    color: "bg-sky-50 text-sky-600 border-sky-100"
  },
  {
    title: "Skin Care",
    desc: "Medical and cosmetic dermatology.",
    icon: Sparkles,
    color: "bg-teal-50 text-teal-600 border-teal-100"
  }
];

// Frequently Asked Questions
const faqs = [
  {
    question: "How do I book an appointment or get an OPD token?",
    answer: "You can book online using our instant booking desk or call our helpline. Walk-in tokens are also issued at our registration counter starting at 8:30 AM daily."
  },
  {
    question: "Is Raahat Hospital open 24x7 for emergencies?",
    answer: "Yes, our 24x7 Emergency and Trauma Unit is active round-the-clock with dedicated critical care physicians, advanced life-support ambulances, and an on-duty surgery team."
  },
  {
    question: "Where is Raahat Hospital located?",
    answer: "We are located at Bhalukdubi, Goalpara, Assam - 783121, near the Goalpara Civil Hospital. It is easily accessible by main roads with ample vehicle parking."
  },
  {
    question: "Do you offer ICU, NICU, and Dialysis facilities?",
    answer: "Yes, we feature a state-of-the-art Intensive Care Unit (ICU), Neonatal ICU (NICU) for newborn care, modular operation theaters, and an advanced Dialysis wing."
  },
  {
    question: "How long does it take to confirm an online booking?",
    answer: "Online bookings are processed instantly. Our administration team will send you a confirmation SMS with your estimated token number and timing within 15 minutes."
  }
];

import AdminPanel from '../components/AdminPanel';
import PublicNotices from '../components/PublicNotices';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, doc, updateDoc } from 'firebase/firestore';

export default function HospitalLandingPage() {
  // Dynamic Gallery Images state
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [dynamicTeamImages, setDynamicTeamImages] = useState<any[]>([]);
  const [dynamicStaffImages, setDynamicStaffImages] = useState<any[]>([]);
  const [dynamicDoctors, setDynamicDoctors] = useState<any[]>([]);

  useEffect(() => {
    // 1. Hospital gallery
    const getLocalImages = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('raahat_local_images') || '[]');
        const filtered = stored.filter((img: any) => img && img.url && !img.url.includes('unsplash.com'));
        return filtered.map((img: any) => ({
          title: 'Raahat Care Facility',
          desc: 'Uploaded hospital gallery view',
          ...img
        }));
      } catch {
        return [];
      }
    };

    setGalleryImages(getLocalImages());

    const q = query(collection(db, 'images'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedImages = snapshot.docs.map(doc => ({
        id: doc.id,
        url: doc.data().url,
        createdAt: doc.data().createdAt,
        title: 'Raahat Care Facility',
        desc: 'Raahat clinical facility update'
      }));
      const local = getLocalImages();
      const combined = [...fetchedImages, ...local].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setGalleryImages(combined);
    }, (error) => {
      console.warn("Firestore image subscription failed. Using local images fallback.", error);
      setGalleryImages(getLocalImages());
    });

    const handleLocalImagesUpdate = () => {
      setGalleryImages(getLocalImages());
    };
    window.addEventListener('raahat_images_updated', handleLocalImagesUpdate);

    // 2. Team gallery
    const getLocalTeamImages = () => {
      try {
        const local = JSON.parse(localStorage.getItem('raahat_local_team_images') || '[]');
        return local.filter((img: any) => img && img.url && !img.url.includes('unsplash.com'));
      } catch {
        return [];
      }
    };

    setDynamicTeamImages(getLocalTeamImages());

    const qTeam = query(collection(db, 'team_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeTeam = onSnapshot(qTeam, (snapshot) => {
      const fetchedTeam = snapshot.docs.map(doc => ({
        id: doc.id,
        url: doc.data().url,
        createdAt: doc.data().createdAt,
        title: doc.data().title || 'Team Excellence',
        desc: doc.data().desc || 'Raahat medical experts',
        role: doc.data().role || 'Clinical Staff',
        category: doc.data().category || 'Clinical'
      }));
      const localTeam = getLocalTeamImages();
      const combinedTeam = [...fetchedTeam, ...localTeam].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setDynamicTeamImages(combinedTeam);
    }, (error) => {
      console.warn("Firestore team image subscription failed. Using local fallback.", error);
      setDynamicTeamImages(getLocalTeamImages());
    });

    const handleLocalTeamUpdate = () => {
      setDynamicTeamImages(getLocalTeamImages());
    };
    window.addEventListener('raahat_team_images_updated', handleLocalTeamUpdate);

    // 2b. Staff gallery
    const getLocalStaffImages = () => {
      try {
        const local = JSON.parse(localStorage.getItem('raahat_local_staff_images') || '[]');
        return local.filter((img: any) => img && img.url && !img.url.includes('unsplash.com'));
      } catch {
        return [];
      }
    };

    setDynamicStaffImages(getLocalStaffImages());

    const qStaff = query(collection(db, 'staff_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeStaff = onSnapshot(qStaff, (snapshot) => {
      const fetchedStaff = snapshot.docs.map(doc => ({
        id: doc.id,
        url: doc.data().url,
        createdAt: doc.data().createdAt,
        title: doc.data().title || 'Medical Personnel',
        desc: doc.data().desc || 'Raahat clinical staff',
        role: doc.data().role || 'Staff Member',
        category: doc.data().category || 'Clinical'
      }));
      const localStaff = getLocalStaffImages();
      const combinedStaff = [...fetchedStaff, ...localStaff].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setDynamicStaffImages(combinedStaff);
    }, (error) => {
      console.warn("Firestore staff image subscription failed. Using local fallback.", error);
      setDynamicStaffImages(getLocalStaffImages());
    });

    const handleLocalStaffUpdate = () => {
      setDynamicStaffImages(getLocalStaffImages());
    };
    window.addEventListener('raahat_staff_images_updated', handleLocalStaffUpdate);

    // 3. Doctors subscription and auto-seeding with dynamic migration for outdated records
    const qDoctors = query(collection(db, 'doctors'), orderBy('createdAt', 'asc'));
    const unsubscribeDoctors = onSnapshot(qDoctors, async (snapshot) => {
      if (snapshot.empty) {
        // Seed doctors collection with static doctors
        for (let i = 0; i < doctors.length; i++) {
          const docData = {
            ...doctors[i],
            createdAt: new Date(Date.now() + i * 1000).toISOString()
          };
          try {
            await addDoc(collection(db, 'doctors'), docData);
          } catch (e) {
            console.error("Error seeding doctor:", e);
          }
        }
      } else {
        const fetchedDocs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setDynamicDoctors(fetchedDocs);

        // Auto-migrate any existing seeded doctors in Firestore that have old placeholders or duplicate avatars
        for (const snapDoc of snapshot.docs) {
          const data = snapDoc.data();
          const localMatch = doctors.find(d => d.name === data.name);
          if (localMatch) {
            const needsUpdate = 
              data.experience === 'Clinical Practice' || 
              data.reviews === 'Patient Satisfaction' ||
              (data.avatar && data.avatar.includes('photo-1622253692010-333f2da6031d') && localMatch.avatar !== data.avatar) ||
              (data.avatar && data.avatar.includes('photo-1579684389782-64d84b5e901a') && localMatch.avatar !== data.avatar) ||
              (data.avatar && data.avatar.includes('photo-1537368910025-700350fe46c7') && localMatch.avatar !== data.avatar && data.name !== 'Dr. Ariful Hoque') ||
              (data.avatar && data.avatar.includes('photo-1559839734-2b71ea197ec2') && localMatch.avatar !== data.avatar && data.name !== 'Dr. Rimli Kaushik Barua');
            
            if (needsUpdate) {
              try {
                await updateDoc(doc(db, 'doctors', snapDoc.id), {
                  details: localMatch.details,
                  avatar: localMatch.avatar,
                  bio: localMatch.bio,
                  education: localMatch.education,
                  experience: localMatch.experience,
                  reviews: localMatch.reviews,
                  timings: localMatch.timings,
                  specialty: localMatch.specialty
                });
                console.log(`ℹ️ Auto-synchronized and updated doctor profile in Firestore: ${data.name}`);
              } catch (e) {
                console.warn(`Could not sync doctor ${data.name} in Firestore:`, e);
              }
            }
          }
        }
      }
    }, (error) => {
      console.warn("Firestore doctors subscription failed. Using local fallback.", error);
      setDynamicDoctors(doctors);
    });

    return () => {
      unsubscribe();
      unsubscribeTeam();
      unsubscribeStaff();
      unsubscribeDoctors();
      window.removeEventListener('raahat_images_updated', handleLocalImagesUpdate);
      window.removeEventListener('raahat_team_images_updated', handleLocalTeamUpdate);
      window.removeEventListener('raahat_staff_images_updated', handleLocalStaffUpdate);
    };
  }, []);

  // Navigation & Screen States
  const [activeTab, setActiveTab] = useState<'about' | 'mission-vision' | 'commitments' | 'values'>('about');
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [selectedTeamCategory, setSelectedTeamCategory] = useState<string>('All');
  const [activeGalleryTab, setActiveGalleryTab] = useState<'infrastructure' | 'staff'>('infrastructure');

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    specialty: '',
    service: '',
    doctor: '',
    date: '',
    timeSlot: 'Morning'
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const displayDoctors = (() => {
    const raw = dynamicDoctors.length > 0 ? dynamicDoctors : doctors;
    const seen = new Set<string>();
    return raw.filter(d => {
      if (!d || !d.name) return false;
      const key = d.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  // Handle appointment form change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = {
        ...prev,
        [name]: value
      };
      
      if (name === 'specialty') {
        // Reset doctor if it doesn't match the new specialty
        const currentDoc = displayDoctors.find(d => d.name === prev.doctor);
        if (currentDoc && currentDoc.specialty !== value && value !== '') {
          updated.doctor = '';
        }
      } else if (name === 'doctor') {
        // If a specific doctor is selected, auto-populate their specialty!
        const selectedDoc = displayDoctors.find(d => d.name === value);
        if (selectedDoc) {
          updated.specialty = selectedDoc.specialty;
        }
      }
      
      return updated;
    });
  };

  // Handle submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const appointmentData = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      specialty: formData.specialty,
      service: formData.service,
      doctor: formData.doctor || 'Any Specialist',
      date: formData.date,
      timeSlot: formData.timeSlot,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    try {
      const { addDoc, collection } = await import('firebase/firestore');
      await addDoc(collection(db, 'appointments'), appointmentData);
      setSubmitting(false);
      setFormSubmitted(true);
    } catch (error) {
      console.warn('Failed to save appointment to Firestore, falling back to LocalStorage...', error);
      try {
        const local = JSON.parse(localStorage.getItem('raahat_local_appointments') || '[]');
        local.unshift({
          id: 'local-' + Date.now(),
          ...appointmentData
        });
        localStorage.setItem('raahat_local_appointments', JSON.stringify(local));
        window.dispatchEvent(new Event('raahat_appointments_updated'));
        setSubmitting(false);
        setFormSubmitted(true);
      } catch (err) {
        setSubmitting(false);
        alert('Failed to submit appointment. Please check your network connection and try again.');
      }
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      specialty: '',
      service: '',
      doctor: '',
      date: '',
      timeSlot: 'Morning'
    });
    setFormSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 overflow-x-hidden selection:bg-blue-600 selection:text-white">
      
      {/* HEADER SECTION */}
      <header className="px-6 py-4 border-b bg-white/90 backdrop-blur-md sticky top-0 z-40 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <a href="/" className="flex items-center gap-3.5 cursor-pointer select-none group" title="Raahat Hospital Home">
            <RaahatLogo className="h-[55px] w-[55px] md:h-[65px] md:w-[65px] transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col">
              <span className="font-black text-[#0B4DA2] tracking-tight text-lg md:text-2xl font-outfit leading-none">
                Raahat Hospital
              </span>
              <span className="font-bold text-[#1DB554] text-[10px] md:text-xs tracking-wider uppercase mt-1 font-sans">
                &amp; Research Center
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-8 font-semibold text-sm">
            <a href="#home" className="text-slate-600 hover:text-blue-600 transition">Home</a>
            <a href="#about" className="text-slate-600 hover:text-blue-600 transition">About Us</a>
            <a href="#specialties" className="text-slate-600 hover:text-blue-600 transition">Departments</a>
            <a href="#doctors" className="text-slate-600 hover:text-blue-600 transition">Doctors</a>
            <a href="#team-gallery" className="text-slate-600 hover:text-blue-600 transition">Team Gallery</a>
            <a href="#services" className="text-slate-600 hover:text-blue-600 transition">Services</a>
            <a href="#contact" className="text-slate-600 hover:text-blue-600 transition">Contact</a>
            <button 
              onClick={() => setIsAdminModalOpen(true)}
              className="text-slate-600 hover:text-blue-600 transition font-semibold cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          {/* Action Button */}
          <div className="hidden lg:flex items-center gap-3">
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-blue-700 shadow-md shadow-blue-100 hover:shadow-lg transition flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="lg:hidden p-2 text-slate-700 hover:text-blue-600 transition focus:outline-none"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* MOBILE NAV DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden fixed top-[73px] left-0 right-0 bg-white border-b shadow-xl z-30 p-6 space-y-4"
          >
            <nav className="flex flex-col space-y-4 font-semibold text-slate-700">
              <a href="#home" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Home</a>
              <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">About Us</a>
              <a href="#specialties" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Departments</a>
              <a href="#doctors" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Doctors</a>
              <a href="#team-gallery" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Team Gallery</a>
              <a href="#services" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Services</a>
              <a href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-blue-600 transition">Contact</a>
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAdminModalOpen(true);
                }}
                className="hover:text-blue-600 transition text-left font-semibold cursor-pointer"
              >
                Sign In
              </button>
            </nav>
            <div className="pt-4 border-t flex flex-col gap-3">
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsEmergencyModalOpen(true);
                }}
                className="w-full bg-rose-50 border border-rose-100 text-rose-600 font-bold py-3 rounded-full text-center hover:bg-rose-100 transition flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 animate-bounce" /> Emergency Call
              </button>
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAppointmentModalOpen(true);
                }}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-full text-center hover:bg-blue-700 shadow-md transition"
              >
                Book Appointment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO SECTION */}
      <section id="home" className="relative px-6 py-16 md:py-24 overflow-hidden" suppressHydrationWarning={true}>
        {/* Hospital building background wallpaper */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <Image 
            src="https://i.ibb.co/fYpCndHm/Whats-App-Image-2026-07-14-at-21-32-57.jpg" 
            alt="Raahat Hospital and Research Centre Building" 
            fill 
            className="object-cover object-center" 
            priority
            quality={100}
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="max-w-7xl mx-auto flex justify-start lg:justify-start">
          {/* Elegant transparent content container aligned to the right on desktop to leave the building image on the left fully visible */}
          <div className="max-w-3xl lg:max-w-2xl space-y-6 text-left bg-transparent p-0 border-none">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-4 py-1.5 rounded-full text-blue-700 text-xs md:text-sm font-semibold tracking-wide shadow-sm">
              <Heart className="w-4 h-4 fill-blue-600 text-blue-600 animate-pulse" />
              <span>Multi-Specialty Hospital · Care 4 Cure</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-none tracking-tight font-outfit">
              Compassion.<br />
              Innovation.<br />
              <span className="text-blue-600">Excellence in Healthcare.</span>
            </h1>

            <p className="text-sm md:text-base text-slate-700 leading-relaxed max-w-2xl font-sans font-medium">
              Delivering advanced, patient-centered healthcare with experienced specialists, 
              modern medical technology, and compassionate care for every stage of life.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => setIsAppointmentModalOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 hover:shadow-lg transition-all flex items-center justify-center gap-2 group text-sm"
              >
                <Calendar className="w-4 h-4 group-hover:rotate-12 transition-transform" /> Book Appointment
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <a 
                href="#doctors"
                className="bg-white border border-slate-200 text-slate-800 px-6 py-3 rounded-full font-bold hover:bg-slate-50 shadow-sm transition text-center flex items-center justify-center gap-2 text-sm"
              >
                <Stethoscope className="w-4 h-4 text-blue-600" /> Meet Our Doctors
              </a>
              <button 
                id="hero-emergency-btn"
                onClick={() => setIsEmergencyModalOpen(true)}
                className="bg-[#b70826] hover:bg-[#b70826]/90 text-white border border-[#edeaea] px-6 py-3 rounded-full font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-rose-950/10 text-sm"
              >
                <Phone className="w-4 h-4 animate-bounce" /> Emergency
              </button>
            </div>

            {/* STATS LISTED */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-200 w-full text-left max-w-md">
              <div>
                <h4 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">4+</h4>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">4+ YEARS OF TRUST</p>
              </div>
              <div>
                <h4 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">30+</h4>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">30+ SPECIALTIES</p>
              </div>
              <div>
                <h4 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">12+</h4>
                <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">12+ EXPERT DOCTORS</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PUBLIC NOTICES / BULLETINS BOARD */}
      <div className="bg-slate-50 border-y border-slate-100 py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <PublicNotices />
        </div>
      </div>

      {/* SPECIALTIES SECTION */}
      <section id="specialties" className="px-6 py-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-block bg-blue-50 text-blue-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">SPECIALTIES</div>
            <h2 className="text-3xl md:text-5xl font-serif text-slate-900 leading-tight">Care across every stage of life</h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed font-sans">
              Explore our specialized departments, each led by experienced consultants.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {specialties.map((spec, i) => (
              <div 
                key={i} 
                className={`${spec.color} p-6 rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between relative overflow-hidden`}
              >
                {/* Accent line */}
                <div className={`absolute top-0 left-0 w-full h-1.5 ${spec.accent} transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300`}></div>
                
                <div>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-all duration-500 bg-white shadow-sm group-hover:scale-110 group-hover:rotate-3`}>
                    <spec.icon className={`w-6 h-6 ${spec.color.split(' ').find(c => c.startsWith('text-'))}`} />
                  </div>
                  <h4 className={`text-xl font-serif font-bold mb-2 transition text-slate-900 group-hover:text-inherit`}>{spec.title}</h4>
                  <p className="text-sm opacity-80 leading-relaxed mb-6 font-sans line-clamp-3">{spec.desc}</p>
                </div>
                
                <button 
                  onClick={() => {
                    setSelectedDepartment(spec.title);
                    document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-sm font-bold flex items-center group/btn cursor-pointer mt-auto w-fit`}
                >
                  <span className="border-b-2 border-transparent group-hover:border-current transition-all">Learn more</span>
                  <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE VALUES SECTION */}
      <section id="values" className="px-6 py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-block bg-blue-50 text-blue-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              CORE VALUES
            </div>
            <h2 className="text-3xl md:text-5xl font-serif text-slate-900 leading-tight">What we stand for</h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed font-sans max-w-xl mx-auto">
              The principles that shape every interaction and decision at Raahat Hospital.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { title: "Compassion", icon: Heart, color: "bg-rose-50 text-rose-600 border-rose-100" },
              { title: "Integrity", icon: ShieldCheck, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
              { title: "Excellence", icon: Award, color: "bg-blue-50 text-blue-600 border-blue-100" },
              { title: "Innovation", icon: Sparkles, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
              { title: "Respect", icon: Users, color: "bg-amber-50 text-amber-600 border-amber-100" },
              { title: "Accountability", icon: CheckCircle2, color: "bg-pink-50 text-pink-600 border-pink-100" },
              { title: "Teamwork", icon: HeartHandshake, color: "bg-teal-50 text-teal-600 border-teal-100" },
              { title: "Patient First", icon: Activity, color: "bg-cyan-50 text-cyan-600 border-cyan-100" },
              { title: "Transparency", icon: Eye, color: "bg-purple-50 text-purple-600 border-purple-100" },
              { title: "Continuous Improvement", icon: Layers, color: "bg-orange-50 text-orange-600 border-orange-100" }
            ].map((value, i) => (
              <div key={i} className="flex flex-col items-center text-center p-5 bg-white rounded-2xl border border-slate-100 hover:shadow-md hover:border-blue-200 transition duration-300">
                <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mb-3 ${value.color} border`}>
                  <value.icon className="w-5 h-5" />
                </span>
                <span className="text-sm font-bold text-slate-800 leading-tight">{value.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-left mb-16">
            <div className="text-blue-600 text-xs font-bold uppercase tracking-widest mb-3">
              SERVICES
            </div>
            <h2 className="text-4xl md:text-5xl font-serif text-slate-900 leading-tight font-normal">
              A complete circle of <span className="text-blue-600">hospital services.</span>
            </h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed font-sans max-w-3xl">
              From 24×7 emergency care to specialty diagnostics and daily support — everything a modern hospital should offer, in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {hospitalServices.map((service, i) => (
              <div 
                key={i} 
                className="bg-white p-8 rounded-3xl border border-slate-100 hover:border-blue-500/10 shadow-sm hover:shadow-lg transition duration-300 group flex flex-col justify-start"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-6 transition duration-300 group-hover:bg-blue-100 group-hover:text-blue-700">
                  <service.icon className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-serif font-medium text-slate-900 mb-2 group-hover:text-blue-600 transition">{service.title}</h4>
                <p className="text-sm text-slate-500 leading-relaxed font-sans">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT THE HOSPITAL COMPREHENSIVE SECTION */}
      <div id="about" className="px-6 py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-5xl mx-auto space-y-20">
          
          {/* About Us & Lobby Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: About Us */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-block bg-blue-50 text-blue-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                ABOUT RAAHAT HOSPITAL
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit tracking-tight leading-tight">
                About Raahat Hospital
              </h2>
              <p className="text-base text-slate-600 leading-relaxed font-sans">
                Raahat Hospital provides compassionate, affordable, and advanced healthcare through experienced doctors, modern technology, and patient-first medical services. Our commitment is to deliver quality treatment with trust, integrity, and clinical excellence.
              </p>
              <div>
                <a 
                  href="#why-choose-us" 
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm px-6 py-3 rounded-full transition shadow-md"
                >
                  Why Choose Us <ChevronRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Column: Lobby Image */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border bg-slate-100 aspect-[4/3] w-full group">
                <Image 
                  src="https://i.ibb.co/kVz7ZjRB/Gemini-Generated-Image-tgc2ghtgc2ghtgc2.png" 
                  alt="Raahat Hospital lobby interior"
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-slate-900/10 pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-center">
                  <p className="text-xs font-bold text-slate-900">Raahat Hospital lobby interior</p>
                </div>
              </div>
            </div>
          </div>

          {/* Our Vision & Our Mission Dual Column */}
          <div className="grid md:grid-cols-2 gap-12 pt-4">
            
            {/* Our Vision */}
            <div className="space-y-6 bg-white p-8 rounded-3xl border border-slate-150 shadow-sm">
              <div>
                <div className="inline-block bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                  Our Vision
                </div>
                <h3 className="text-2xl font-black text-slate-900 font-outfit">Our Vision</h3>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">A healthier community through ethical, technology-driven care.</p>
              </div>
              <div className="space-y-4 text-sm md:text-base text-slate-600 leading-relaxed font-sans">
                <p className="font-bold text-teal-800 bg-teal-50/50 p-3.5 rounded-2xl border border-teal-100/50">
                  &ldquo;A healthier community through ethical, technology-driven care.&rdquo;
                </p>
                <p>
                  To become one of the most trusted and leading multi-specialty healthcare institutions, recognized for clinical excellence, innovation, compassionate patient care, and continuous improvement in medical services. We strive to create a healthier community through accessible, ethical, and technology-driven healthcare.
                </p>
              </div>
            </div>

            {/* Our Mission */}
            <div className="space-y-6 bg-white p-8 rounded-3xl border border-slate-150 shadow-sm">
              <div>
                <div className="inline-block bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                  Our Mission
                </div>
                <h3 className="text-2xl font-black text-slate-900 font-outfit">Our Mission</h3>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Our day-to-day commitments</p>
              </div>
              <ul className="space-y-3">
                {[
                  "Deliver high-quality healthcare with compassion and integrity.",
                  "Provide advanced medical treatments using modern technology.",
                  "Ensure affordable and accessible healthcare for everyone.",
                  "Promote patient safety and satisfaction.",
                  "Build long-term trust through ethical medical practices.",
                  "Encourage continuous learning and medical innovation.",
                  "Create a healing environment focused on dignity, respect, and excellence."
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 border border-emerald-100">
                      ✓
                    </span>
                    <span className="text-xs md:text-sm font-semibold text-slate-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* DR. REAZ UDDIN AHMED SECTION */}
          <div className="pt-16 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Image */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 aspect-[4/5] w-full group">
                  <Image 
                    src="https://i.ibb.co/mFRNwLKh/Whats-App-Image-2026-07-15-at-21-27-50-1.jpg" 
                    alt="Dr. Reaz Uddin Ahmed"
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Right Column: Bio */}
              <div className="lg:col-span-7 space-y-6 text-left order-1 lg:order-2">
                <div className="inline-block bg-blue-50 text-blue-800 border border-blue-200/60 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  MANAGING DIRECTOR
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-slate-900 font-outfit tracking-tight leading-tight">
                  Dr. Reaz Uddin Ahmed
                </h3>
                <p className="text-base text-slate-600 leading-relaxed font-sans">
                  Dr. Reaz Uddin Ahmed is a distinguished anesthesiologist with more than twenty years of experience in clinical practice. Throughout his medical career, he has been committed to providing safe, compassionate, and patient-centered care, earning the trust and respect of patients, colleagues, and the wider healthcare community.
                </p>
                <p className="text-base text-slate-600 leading-relaxed font-sans">
                  Beyond his achievements in medicine, Dr. Ahmed is also a visionary entrepreneur and educationist. Guided by a strong belief in the transformative power of education, he has played a leading role in establishing and supporting numerous educational institutions. His efforts have created valuable opportunities for students and contributed significantly to the advancement of quality education in his community.
                </p>
                <p className="text-base text-slate-600 leading-relaxed font-sans">
                  Combining professional excellence with social responsibility, Dr. Ahmed has dedicated his life to serving humanity through healthcare, education, and leadership. His unique ability to bridge the fields of medicine and entrepreneurship has enabled him to make a lasting impact on both individual lives and institutional development.
                </p>
              </div>
            </div>
          </div>

          {/* WHY CHOOSE US Section */}
          <div id="why-choose-us" className="pt-16 border-t border-slate-200">
            <div className="text-left mb-10">
              <div className="text-blue-600 text-xs font-bold uppercase tracking-widest mb-3">
                WHY CHOOSE US
              </div>
              <h3 className="text-4xl md:text-5xl font-serif text-slate-900 leading-tight font-normal">Care built around patients</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: "Experienced Specialists",
                  desc: "A trusted team of consultants across every major medical specialty."
                },
                {
                  title: "Modern Infrastructure",
                  desc: "Contemporary facilities designed for comfort, safety and healing."
                },
                {
                  title: "Advanced Diagnostics",
                  desc: "In-house laboratory and imaging with fast, accurate reporting."
                },
                {
                  title: "Affordable Healthcare",
                  desc: "Transparent, ethical pricing that keeps quality care accessible."
                },
                {
                  title: "Personalized Treatment",
                  desc: "Individual care plans built around each patient's unique needs."
                },
                {
                  title: "24 × 7 Emergency Care",
                  desc: "Round-the-clock emergency response with a dedicated team."
                },
                {
                  title: "Dedicated Patient Support",
                  desc: "A friendly team to help you at every step of your care journey."
                },
                {
                  title: "Safe & Hygienic Environment",
                  desc: "Strict infection-control protocols across the entire hospital."
                },
                {
                  title: "Digital Appointment System",
                  desc: "Book consultations online in under a minute."
                },
                {
                  title: "Compassionate Care",
                  desc: "Care delivered with warmth, dignity and respect."
                }
              ].map((reason, i) => (
                <div 
                  key={i} 
                  className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-blue-500/10 transition duration-300 flex flex-col justify-start"
                >
                  <h4 className="text-lg md:text-xl font-bold text-slate-900 mb-2 font-sans">{reason.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed font-sans">{reason.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* GALLERY SECTION */}
      <section className="px-6 py-20 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-block bg-blue-50 text-blue-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">GALLERY</div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit">Inside Raahat Hospital</h2>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              Explore our facilities, care spaces, and advanced medical infrastructure designed for superior healing.
            </p>
          </div>

          {/* GALLERY TAB SWITCHER */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
            <button
              onClick={() => setActiveGalleryTab('infrastructure')}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-all duration-300 border ${
                activeGalleryTab === 'infrastructure'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100/80'
                  : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              🏢 Infrastructure & Care Spaces
            </button>
            <button
              onClick={() => setActiveGalleryTab('staff')}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-all duration-300 border ${
                activeGalleryTab === 'staff'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100/80'
                  : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              👩‍⚕️ Our Dedicated Staff
            </button>
          </div>

          <div className="relative min-h-[350px]">
            <AnimatePresence mode="wait">
              {activeGalleryTab === 'infrastructure' ? (
                <motion.div
                  key="infra-gallery"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {[
                    ...galleryImages,
                    { title: 'Digital X-Ray Unit', desc: 'Modern high-frequency digital radiography for rapid and accurate diagnosis.', url: 'https://i.ibb.co/LDNZRs20/Whats-App-Image-2026-07-15-at-21-54-00.jpg' },
                    { title: 'Color Doppler Ultrasound', desc: 'Advanced non-invasive diagnostic scanning with real-time multi-dimensional imaging.', url: 'https://i.ibb.co/yF8MJHtW/Whats-App-Image-2026-07-15-at-21-54-18.jpg' },
                    { title: 'Advanced CT Scan Facility', desc: 'State-of-the-art computed tomography imaging offering comprehensive diagnostic details.', url: 'https://i.ibb.co/dwHHgRGT/Whats-App-Image-2026-07-15-at-21-54-31.jpg' },
                    { title: 'Clinical Pathology Laboratory', desc: 'Fully automated medical lab providing complete range of pathology and bio-tests.', url: 'https://i.ibb.co/WWfSzsWQ/Whats-App-Image-2026-07-15-at-21-54-56.jpg' },
                    { title: 'OPD Waiting & Registration', desc: 'Modern outpatient department seating area and professional registration desk.', url: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg' }
                  ].map((img, i) => (
                    <div key={i} className="group relative rounded-3xl overflow-hidden h-72 shadow-md border bg-slate-100">
                      <Image 
                        src={img.url}
                        alt={img.desc} 
                        fill 
                        className="object-cover transition-transform duration-700 group-hover:scale-110" 
                        referrerPolicy="no-referrer" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-transparent transition-opacity duration-300"></div>
                      
                      <div className="absolute bottom-6 left-6 right-6 text-white transform translate-y-2 group-hover:translate-y-0 transition duration-300">
                        <h4 className="text-lg font-bold text-white leading-tight">{img.title}</h4>
                        <p className="text-xs text-slate-300 mt-1">{img.desc}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="staff-gallery"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {[...dynamicStaffImages, ...staffGalleryImages].map((img, i) => (
                    <div key={i} className="group relative rounded-3xl overflow-hidden h-72 shadow-md border bg-slate-100">
                      <Image 
                        src={img.url}
                        alt={img.desc} 
                        fill 
                        className="object-cover transition-transform duration-700 group-hover:scale-110" 
                        referrerPolicy="no-referrer" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-transparent transition-opacity duration-300"></div>
                      
                      <div className="absolute bottom-6 left-6 right-6 text-white transform translate-y-2 group-hover:translate-y-0 transition duration-300">
                        <h4 className="text-lg font-bold text-white leading-tight">{img.title}</h4>
                        <p className="text-xs text-slate-300 mt-1">{img.desc}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* OUR DOCTORS SECTION */}
      <section id="doctors" className="px-6 py-24 bg-gradient-to-b from-white to-slate-50/40 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.03),transparent)] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-block bg-blue-50 text-blue-700 border border-blue-100 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">Our Clinical Team</div>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit">Meet the Specialists Behind Your Care</h2>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              Our clinical department consultants possess multi-decade practice and a strong compassion-driven approach.
            </p>
          </div>

          {/* DEPARTMENT FILTER CAPSULES */}
          <div className="mb-12">
            {/* Desktop and Tablet: Wrapped Flex layout */}
            <div className="hidden md:flex md:flex-wrap md:justify-center gap-2.5">
              {['All', ...specialties.map(s => s.title)].map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 border cursor-pointer text-center ${
                    selectedDepartment === dept
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100'
                      : 'bg-white text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>

            {/* Mobile: Horizontal scrolling pills with indicator */}
            <div className="md:hidden space-y-2 w-full">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest pl-1">Filter by Department</p>
              <div className="flex overflow-x-auto pb-3 gap-2 scrollbar-none snap-x snap-mandatory -mx-6 px-6">
                {['All', ...specialties.map(s => s.title)].map((dept) => (
                  <button
                    key={dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap snap-start border shrink-0 transition-all ${
                      selectedDepartment === dept
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200/80'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DOCTOR CARDS GRID */}
          <motion.div 
            layout 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {displayDoctors
                .filter(doc => selectedDepartment === 'All' || doc.specialty.toLowerCase() === selectedDepartment.toLowerCase())
                .map((doc, i) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    key={doc.id || doc.name} 
                    className="bg-white border border-slate-200/60 p-8 rounded-3xl hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      <div 
                        onClick={() => setSelectedDoctor(doc)}
                        className="relative w-full h-[280px] rounded-3xl overflow-hidden border border-slate-100 bg-slate-50 cursor-pointer mb-6 group-hover:shadow-md transition-all duration-500 shrink-0"
                      >
                        <Image 
                          src={doc.avatar} 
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
                        onClick={() => setSelectedDoctor(doc)}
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
                          onClick={() => setSelectedDoctor(doc)}
                          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-full transition text-center cursor-pointer"
                        >
                          View Profile
                        </button>
                        <button 
                          onClick={() => {
                            setFormData(prev => ({ ...prev, specialty: doc.specialty, doctor: doc.name }));
                            setIsAppointmentModalOpen(true);
                          }}
                          className="flex-1 bg-blue-600 text-white font-extrabold text-xs py-2.5 rounded-full hover:bg-blue-700 transition shadow-sm hover:shadow-md hover:shadow-blue-500/10"
                        >
                          Book Slot
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </motion.div>

          <div className="text-center mt-12">
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 font-bold px-8 py-3.5 rounded-full transition inline-flex items-center gap-2 text-sm"
            >
              <Users className="w-4 h-4 text-blue-600" /> Consult With Any Specialist Now
            </button>
          </div>
        </div>
      </section>



      {/* RAAHAT HEALTHCARE HEROES & TEAM GALLERY */}
      <section id="team-gallery" className="px-6 py-24 bg-gradient-to-b from-slate-50 to-white relative border-b border-slate-150">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(29,181,84,0.03),transparent)] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-100 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              Medical Technology
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit tracking-tight">
              Advanced Clinical Infrastructure
            </h2>
            <p className="text-base text-slate-600 mt-4 leading-relaxed font-sans">
              High-precision diagnostics, robotic critical care monitors, and advanced cell analysis systems powering modern healing.
            </p>
          </div>

          {/* TEAM GALLERY CATEGORY CAPSULES */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
            {[
              { id: 'All', label: 'All Tech' },
              { id: 'Infrastructure', label: 'Facility' },
              { id: 'Diagnostics', label: 'Lab & Imaging' },
              { id: 'Emergency', label: 'Critical Care' },
              { id: 'Clinical', label: 'Advanced Tech' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedTeamCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer transition-all duration-200 border ${
                  selectedTeamCategory === cat.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100'
                    : 'bg-white text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* TEAM GALLERY CARDS GRID */}
          <motion.div 
            layout 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {[...dynamicTeamImages, ...teamGalleryImages]
                .filter(img => selectedTeamCategory === 'All' || img.category === selectedTeamCategory)
                .map((img, idx) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    key={img.id || img.title || idx}
                    className="group relative rounded-3xl overflow-hidden h-80 bg-slate-900 border border-slate-150 shadow-sm hover:shadow-xl hover:border-blue-500/20 transition-all duration-300 flex flex-col justify-end"
                  >
                    <Image 
                      src={img.url}
                      alt={img.desc}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-90"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent transition-opacity duration-300"></div>
                    
                    {/* Role badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-blue-600/90 text-white backdrop-blur-sm text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full">
                        {img.role}
                      </span>
                    </div>

                    {/* Image details */}
                    <div className="p-6 relative z-10 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
                      <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest block mb-1">
                        {img.category} Unit
                      </span>
                      <h4 className="text-base font-bold text-white font-sans leading-snug">
                        {img.title}
                      </h4>
                      <p className="text-xs text-slate-300 mt-2 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 leading-relaxed font-sans">
                        {img.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </motion.div>

        </div>
      </section>



      {/* FREQUENTLY ASKED QUESTIONS */}
      <section id="faqs" className="px-6 py-24 bg-white border-b">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block bg-teal-50 text-teal-700 border border-teal-150 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              FAQ Help Desk
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit tracking-tight">
              Have questions? We&apos;re here to help.
            </h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed">
              Find answers to common questions about appointments, emergency trauma services, location, and specialties.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index}
                className="border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-300 bg-slate-50/30"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                >
                  <span className="font-extrabold text-slate-900 text-sm md:text-base pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown 
                    className={`w-5 h-5 text-slate-500 flex-shrink-0 transition-transform duration-200 ${
                      openFaqIndex === index ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                
                <AnimatePresence initial={false}>
                  {openFaqIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-5 pt-1 text-slate-600 text-xs md:text-sm leading-relaxed border-t border-slate-100 bg-white">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOOK APPOINTMENT CTA BANNER */}
      <section className="px-6 py-20 bg-gradient-to-tr from-blue-600 to-indigo-700 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.1),transparent)] pointer-events-none"></div>
        <div className="max-w-4xl mx-auto relative z-10 space-y-6">
          <h2 className="text-3xl md:text-5xl font-black font-outfit">Your health, one appointment away.</h2>
          <p className="text-base md:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Pick a clinic department, choose your preferred specialist and select a date — our reception team will confirm your slot shortly via SMS.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button 
              onClick={() => setIsAppointmentModalOpen(true)}
              className="bg-white text-blue-700 px-8 py-4 rounded-full font-extrabold hover:bg-slate-100 shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="w-5 h-5 text-blue-600" /> Book Consultation Online
            </button>
            <button 
              onClick={() => setIsEmergencyModalOpen(true)}
              className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-4 rounded-full font-bold transition flex items-center justify-center gap-2 border border-rose-400/30"
            >
              <PhoneCall className="w-5 h-5" /> Emergency Support Hotline
            </button>
          </div>
        </div>
      </section>

      {/* CONTACT INFO / LOCATION MAP STRIP */}
      <section id="contact" className="px-6 py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-extrabold text-slate-900">Hospital Address</h5>
              <p className="text-sm text-slate-600 mt-1">Bhalukdubi, Near Goalpara Civil Hospital, Goalpara, Assam - 783121</p>
              <a 
                href="https://maps.google.com/?q=Raahat+Hospital+Goalpara" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1 mt-1.5"
              >
                Get Directions <ChevronRight className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-extrabold text-slate-900">Patient Helpline</h5>
              <p className="text-sm text-slate-600 mt-1">Direct Helpline: +91 86383 38913</p>
              <p className="text-xs text-slate-500 mt-0.5">Emergency Trauma support available 24/7</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock3 className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-extrabold text-slate-900">Operating Hours</h5>
              <p className="text-sm text-slate-600 mt-1">Outpatient (OPD): 9:00 AM — 8:00 PM</p>
              <p className="text-xs text-slate-500 mt-0.5">In-patient & Emergency Care: 24 Hours Active</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-6 py-16 bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Column 1: Raahat Hospital Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 group">
              <div className="flex-shrink-0">
                <RaahatLogo className="w-12 h-12 bg-white rounded-xl border border-slate-700 p-1 shadow-sm group-hover:scale-105 transition-transform duration-300" size={48} />
              </div>
              <div>
                <div className="text-xl font-black text-white tracking-tight leading-none font-outfit">
                  Raahat Hospital
                </div>
                <div className="text-[10px] text-teal-400 tracking-widest font-extrabold uppercase mt-1 font-sans">
                  &amp; Research Center
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Compassion. Innovation. Excellence in Healthcare. Delivering advanced, patient-centered medical care every day.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">Explore</h5>
            <ul className="space-y-2 text-sm">
              <li><a href="#home" className="hover:text-white transition">Home</a></li>
              <li><a href="#about" className="hover:text-white transition">About Us</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Departments</a></li>
              <li><a href="#doctors" className="hover:text-white transition">Doctors</a></li>
              <li><a href="#team-gallery" className="hover:text-white transition">Team Gallery</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Services</a></li>
              <li><button onClick={() => setIsAppointmentModalOpen(true)} className="hover:text-white text-left transition">Book Appointment</button></li>
              <li><a href="#contact" className="hover:text-white transition">Contact</a></li>
            </ul>
          </div>

          {/* Column 3: Departments */}
          <div>
            <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">Departments</h5>
            <ul className="space-y-2 text-sm">
              <li><a href="#specialties" className="hover:text-white transition">Medicine</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Orthopedics</a></li>
              <li><a href="#specialties" className="hover:text-white transition">General & Endo-Laparoscopic Surgery</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Pediatrics & Neonatology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Gynecology & Obstetrics</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Urology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Ophthalmology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Pathology</a></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">Contact</h5>
            <div className="space-y-3 text-sm">
              <p className="text-slate-300 font-semibold">Raahat Hospital, India</p>
              <p className="text-slate-300 font-semibold">+91 86383 38913</p>
              <p className="text-slate-300 font-semibold">raahathosp2022@gmail.com</p>
              <p className="text-slate-400 text-xs">24 x 7 Emergency • OPD: 9:00 AM – 8:00 PM</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-left">
            <p>© 2026 Raahat Hospital. All rights reserved.</p>
            <span className="hidden md:inline text-slate-700">|</span>
            <p className="text-slate-500">
              Powered by <span className="text-slate-400 font-medium">The next vision</span>
            </p>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition">Terms of Care</a>
          </div>
        </div>
      </footer>

      {/* APPOINTMENT BOOKING MODAL */}
      <AnimatePresence>
        {isAppointmentModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              {/* Overlay background */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAppointmentModalOpen(false)}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-0"
              ></motion.div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              {/* Modal Box */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative z-50 inline-block w-full max-w-lg p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                
                {/* Close Button */}
                <button 
                  onClick={() => {
                    setIsAppointmentModalOpen(false);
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
                          {displayDoctors
                            .filter(d => d.specialty.toUpperCase() === formData.specialty.toUpperCase() || formData.specialty === '')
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
                        setIsAppointmentModalOpen(false);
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

      {/* EMERGENCY SUPPORT MODAL */}
      <AnimatePresence>
        {isEmergencyModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              {/* Overlay background */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsEmergencyModalOpen(false)}
                className="absolute inset-0 bg-red-950/40 backdrop-blur-sm z-0"
              ></motion.div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              {/* Modal Box */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative z-50 inline-block w-full max-w-md p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white border border-red-100 shadow-2xl rounded-3xl"
              >
                
                {/* Close Button */}
                <button 
                  onClick={() => setIsEmergencyModalOpen(false)}
                  className="absolute top-6 right-6 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center animate-bounce">
                      <PhoneCall className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-rose-600 font-outfit">24×7 Trauma Helpline</h3>
                      <p className="text-xs text-slate-500">Immediate clinical response & ambulance dispatch</p>
                    </div>
                  </div>

                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-3">
                    <p className="text-xs text-rose-700 font-semibold leading-relaxed">
                      If you are facing a severe health event, cardiac pain, breathing crisis, or an accident trauma, please contact our on-duty supervisors instantly:
                    </p>
                    <div className="space-y-2">
                      <a 
                        href="tel:+918638338913" 
                        className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-center py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition shadow"
                      >
                        <Phone className="w-4 h-4 fill-current text-white" /> Dial Helpline: +91 86383 38913
                      </a>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h5 className="font-bold text-slate-900 text-sm">Emergency Readiness Protocols:</h5>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li className="flex gap-2">
                        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span>Dedicated triage area staffed with anesthetists & trauma specialists.</span>
                      </li>
                      <li className="flex gap-2">
                        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span>Advanced cardiac life support (ACLS) ambulance vehicles standing by.</span>
                      </li>
                      <li className="flex gap-2">
                        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span>Immediate blood storage & fully operative surgery theatres.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button 
                      onClick={() => setIsEmergencyModalOpen(false)}
                      className="bg-slate-100 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-full hover:bg-slate-200 transition"
                    >
                      Dismiss Notification
                    </button>
                  </div>
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* DOCTOR BIO PROFILE DRAWER MODAL */}
      <AnimatePresence>
        {selectedDoctor && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              {/* Overlay background */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedDoctor(null)}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-0"
              ></motion.div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              {/* Modal Box */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative z-50 inline-block w-full max-w-lg p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                
                {/* Close Button */}
                <button 
                  onClick={() => setSelectedDoctor(null)}
                  className="absolute top-6 right-6 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                    <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-3xl overflow-hidden border-4 border-slate-50 shadow-md bg-slate-50 flex-shrink-0">
                      <Image 
                        src={selectedDoctor.avatar} 
                        alt={selectedDoctor.name} 
                        fill 
                        className="object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="pt-2">
                      <h3 className="text-2xl font-black text-slate-900 font-outfit">{selectedDoctor.name}</h3>
                      <p className="text-blue-600 text-xs font-bold tracking-widest uppercase mt-0.5">{selectedDoctor.specialty}</p>
                      <p className="text-slate-500 text-xs mt-1">{selectedDoctor.details.split('|')[0]}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">About Doctor</h5>
                      <p className="text-sm text-slate-600 leading-relaxed">{selectedDoctor.bio}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Education</h5>
                        <p className="text-xs text-slate-700 leading-tight font-semibold">{selectedDoctor.education}</p>
                      </div>
                      <div>
                        <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Experience</h5>
                        <p className="text-xs text-slate-700 leading-tight font-semibold">{selectedDoctor.experience}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">OPD Hours</h5>
                        <p className="text-xs text-slate-700 leading-tight font-semibold">{selectedDoctor.timings}</p>
                      </div>
                      <div>
                        <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Satisfaction</h5>
                        <p className="text-xs text-emerald-600 leading-tight font-semibold">{selectedDoctor.reviews}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex gap-3">
                    <button 
                      onClick={() => setSelectedDoctor(null)}
                      className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition text-sm text-center"
                    >
                      Dismiss Bio
                    </button>
                    <button 
                      onClick={() => {
                        const docName = selectedDoctor.name;
                        const docSpec = selectedDoctor.specialty;
                        setSelectedDoctor(null);
                        setTimeout(() => {
                          setFormData(prev => ({ ...prev, specialty: docSpec, doctor: docName }));
                          setIsAppointmentModalOpen(true);
                        }, 200);
                      }}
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

      {/* ADMIN PORTAL MODAL */}
      <AnimatePresence>
        {isAdminModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
              {/* Overlay background */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAdminModalOpen(false)}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-0"
              ></motion.div>

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              {/* Modal Box */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative z-50 inline-block w-[652px] max-w-full p-8 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                {/* Close Button */}
                <button 
                  onClick={() => setIsAdminModalOpen(false)}
                  className="absolute top-6 right-6 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <AdminPanel onClose={() => setIsAdminModalOpen(false)} />

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
