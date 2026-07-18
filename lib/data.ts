import { BookOpen, Stethoscope, Activity, HeartPulse, Baby, FlaskConical, Zap, Droplets, Brain } from 'lucide-react';

export const specialties = [
  { 
    title: '🏥 Medicine', 
    desc: 'General medicine, chronic disease management, diabetes and wellness care.',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    accent: 'bg-blue-600',
    icon: Stethoscope
  },
  { 
    title: '🦴 Orthopedics', 
    desc: 'Comprehensive bone, joint, spine diagnostics and complex trauma care.',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    accent: 'bg-amber-600',
    icon: Activity
  },
  { 
    title: '✂️ General & Endo-Laparoscopic Surgery', 
    desc: 'Minimally invasive keyhole procedures and endo-laparoscopic surgeries.',
    color: 'bg-red-50 text-red-700 border-red-200',
    accent: 'bg-red-600',
    icon: Zap
  },
  { 
    title: '👶 Pediatrics & Neonatology', 
    desc: 'Newborn care, infant wellness, and pediatric critical support.',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    accent: 'bg-rose-500',
    icon: Baby
  },
  { 
    title: '🤰 Gynocology & Obstretics', 
    desc: 'Full-spectrum women\'s wellness, advanced maternity, and obstetric care.',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    accent: 'bg-purple-600',
    icon: HeartPulse
  },
  { 
    title: '💧 Urology', 
    desc: 'Expert care for kidney, bladder, prostate, and urinary disorders.',
    color: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accent: 'bg-cyan-600',
    icon: Droplets
  },
  { 
    title: '🔪 General Surgery', 
    desc: 'Surgical interventions for major systemic diseases and trauma.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-600',
    icon: Activity
  },
  { 
    title: '🧠 Neurology', 
    desc: 'Advanced diagnosis and therapies for brain, nerve, and spinal disorders.',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accent: 'bg-indigo-600',
    icon: Brain
  },
  { 
    title: '🧠💬 Neuropsychiatry', 
    desc: 'Dual care for interrelated neurological conditions and mental health.',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    accent: 'bg-violet-600',
    icon: Brain
  },
  { 
    title: '👁️ Ophthamology', 
    desc: 'Comprehensive vision correction, cataract surgeries, and retina care.',
    color: 'bg-teal-50 text-teal-700 border-teal-200',
    accent: 'bg-teal-600',
    icon: Activity
  },
  { 
    title: '👂 ENT', 
    desc: 'Advanced ear, nose, throat, head and neck therapies.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-600',
    icon: Activity
  },
  { 
    title: '🔬 Pathology', 
    desc: 'Advanced diagnostic screening, laboratory analyses, and comprehensive histopathology services.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accent: 'bg-emerald-600',
    icon: FlaskConical
  }
];

export const doctors = [
  { 
    name: 'Dr. Ariful Hoque', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD | Consultant Medicine Specialist',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Medicine Specialist with over 10 years of experience in adult diagnosis and systemic treatments.',
    education: 'MBBS, MD',
    experience: 'Over 10 years',
    reviews: '98% Patient Approval',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Ashif Ikbal', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD, PGT | Consultant Medicine Specialist & Diabetes Specialist',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Medicine Specialist with post-graduate training in Diabetics Management.',
    education: 'MBBS, MD, PGT (Diabetes Management)',
    experience: 'Over 5 years',
    reviews: '99% Patient Approval',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Rimli Kaushik Barua', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD | Consultant Medicine Specialist',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Dedicated Consultant Medicine Specialist focused on internal medicine and metabolic syndromes.',
    education: 'MBBS, MD',
    experience: '8+ years',
    reviews: '97% Patient Trust',
    timings: 'Monday to Sunday'
  },
  { 
    name: 'DR . NIPUNI CH', 
    specialty: '🦴 Orthopedics', 
    details: 'MBBS, MS | Consultant Orthopedic Surgeon',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Orthopedic Surgeon specializing in bone, joint, and spine diagnostics.',
    education: 'MBBS, MS',
    experience: '8+ years',
    reviews: '98% Patient Approval',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Husni Mubarak Akand', 
    specialty: '✂️ General & Endo-Laparoscopic Surgery', 
    details: 'MBBS, MS, FMS | Endo-Laparoscopic Surgeon',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Endo-Laparoscopic Surgeon specializing in minimally invasive procedures and keyhole surgeries.',
    education: 'MBBS, MS, FMS',
    experience: '10+ years',
    reviews: '99% Success Rate',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Surgical Support Team', 
    specialty: '✂️ General & Endo-Laparoscopic Surgery', 
    details: 'Qualified OT Technicians & Anesthesiology Support',
    avatar: 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=800&h=600&auto=format&fit=crop',
    bio: 'Our dedicated surgical support team ensures clinical safety and precision during complex endo-laparoscopic operations.',
    education: 'OT Management Certified',
    experience: 'Multi-specialty Coordination',
    reviews: '100% Patient Safety',
    timings: '24/7 Coverage'
  },
  { 
    name: 'Dr. Nur Yeasin', 
    specialty: '👶 Pediatrics & Neonatology', 
    details: 'MBBS, DCH | Pediatrician & Neonatologist',
    avatar: 'https://images.unsplash.com/photo-1582750433449-64935284125b?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Pediatric specialist focused on neonatal intensive care and infant wellness.',
    education: 'MBBS, DCH',
    experience: '6+ years',
    reviews: '98% Happy Families',
    timings: 'Monday to Sunday'
  },
  { 
    name: 'Dr. Nazrul Islam', 
    specialty: '🤰 Gynocology & Obstretics', 
    details: 'MBBS, MS, DGO | Consultant Gynaecologist',
    avatar: 'https://images.unsplash.com/photo-1605684954274-1293fb784a62?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Gynaecologist focused on advanced maternity and obstetric care.',
    education: 'MBBS, MS, DGO',
    experience: '12+ years',
    reviews: '99% Patient Approval',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. S.M.A Zakaria', 
    specialty: '🤰 Gynocology & Obstretics', 
    details: 'MBBS, MS (O&G) | Consultant Gynaecologist Obstetrician',
    avatar: 'https://images.unsplash.com/photo-1584432810601-6c7f27d2362b?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Gynaecologist and Obstetrician specializing in women’s health and obstetric services.',
    education: 'MBBS, MS (O&G)',
    experience: '10+ years',
    reviews: '97% Positive Feedback',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Noushim Akram Huda', 
    specialty: '💧 Urology', 
    details: 'MBBS, MS, MCh | Consultant Urology Specialist',
    avatar: 'https://images.unsplash.com/photo-1637059824899-a441006a6875?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Urology Specialist specializing in kidney, bladder, and urinary tract disorders.',
    education: 'MBBS, MS, MCh',
    experience: '8+ years',
    reviews: '98% Success Rate',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Asif Afsar', 
    specialty: '🔪 General Surgery', 
    details: 'MBBS, MS | Consultant General Surgeon',
    avatar: 'https://images.unsplash.com/photo-1618498082410-b4aa22193b38?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant General Surgeon specializing in surgical critical care and trauma operations.',
    education: 'MBBS, MS',
    experience: '9+ years',
    reviews: '96% Success Rate',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Khursid Alam', 
    specialty: '🧠 Neurology', 
    details: 'MBBS, MS | Consultant Neurologist',
    avatar: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant Neurologist focused on diagnosing brain, nerve, and spinal conditions.',
    education: 'MBBS, MS',
    experience: '8+ years',
    reviews: '99% Patient Satisfaction',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Nivedita Chauhan', 
    specialty: '🧠💬 Neuropsychiatry', 
    details: 'MBBS, MD | Neuropsychiatry Specialist',
    avatar: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Expert in Neuropsychiatry, treating complex neurological and mental health conditions.',
    education: 'MBBS, MD',
    experience: '7+ years',
    reviews: '98% Patient Trust',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Minhaz Uddin Ahmed', 
    specialty: '👁️ Ophthamology', 
    details: 'MBBS, MS | Consultant Ophthalmology Specialist',
    avatar: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Esteemed Ophthalmology Specialist specializing in eye surgeries and vision health.',
    education: 'MBBS, MS',
    experience: '9+ years',
    reviews: '97% Success Rate',
    timings: 'Monday to Saturday'
  },
  { 
    name: 'Dr. Mohd Abdul Halim', 
    specialty: '👂 ENT', 
    details: 'MBBS | Consultant ENT Specialist',
    avatar: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=600&h=600&auto=format&fit=crop',
    bio: 'Consultant ENT Specialist dedicated to ear, nose, and throat diagnostic care.',
    education: 'MBBS',
    experience: '6+ years',
    reviews: '98% Patient Satisfaction',
    timings: 'Monday to Saturday'
  }
];

export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .trim()
    .replace(/ +/g, '-');
};

export const normalizeSpecialty = (str: string) => {
  if (!str) return '';
  // Remove non-alphanumeric characters (including emojis), then trim and lowercase
  return str.replace(/[^\w\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
};

export const normalizeDoctorName = (name: string): string => {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/^dr[\s.]*/i, '') // strip "dr", "dr.", "dr .", "dr. ", etc. prefix at the start
    .replace(/[^a-z0-9]/g, '') // remove all spaces, punctuation, and other non-alphanumeric characters
    .trim();
};


