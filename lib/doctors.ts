export interface Doctor {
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

export const staticDoctors: Doctor[] = [
  { 
    name: 'Dr. Ariful Hoque', 
    specialty: '🏥 Medicine', 
    details: 'MBBS, MD | Consultant Medicine Specialist',
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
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
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
    bio: 'Consultant ENT Specialist dedicated to ear, nose, and throat diagnostic care.',
    education: 'MBBS',
    experience: '6+ years',
    reviews: '98% Positive Feedback',
    timings: 'Monday to Saturday'
  },
  {
    name: 'Dr. Sudipta Das',
    specialty: '🔬 Pathology',
    details: 'MD | Consultant Pathologist',
    avatar: 'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg',
    bio: 'Consultant Pathologist focused on accurate histopathology and clinical laboratory diagnostics.',
    education: 'MD',
    experience: '10+ years',
    reviews: '100% Precision',
    timings: 'Monday to Saturday'
  }
];
