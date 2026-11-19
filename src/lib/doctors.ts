/* eslint-disable */
import { safeStorage } from './safeStorage';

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
  maxSlots?: number;
}

export const DEFAULT_DOCTOR_AVATAR = '/default-doctor-avatar.jpg';

const LOCAL_IMAGE_MIRRORS: Record<string, string> = {
  'https://i.ibb.co/Pz493LhC/Whats-App-Image-2026-07-15-at-21-30-23.jpg': '/assets/gallery/staff-nursing.webp',
  'https://i.ibb.co/DPYnk5qP/Whats-App-Image-2026-07-15-at-21-29-07.jpg': '/assets/gallery/staff-laboratory.webp',
  'https://i.ibb.co/sJcsFddL/Whats-App-Image-2026-07-15-at-21-28-50.jpg': '/assets/gallery/staff-pharmacy.webp',
  'https://i.ibb.co/BV9yd6rK/Whats-App-Image-2026-07-15-at-21-29-28.jpg': '/assets/gallery/staff-icu.webp',
  'https://i.ibb.co/BVMSGGmR/Whats-App-Image-2026-07-15-at-21-34-22-1.jpg': '/assets/gallery/staff-ctscan.webp',
  'https://i.ibb.co/5gxDSRTW/Whats-App-Image-2026-07-15-at-21-37-10.jpg': '/assets/gallery/staff-xray.webp',
  'https://imgh.in/host/skc5jr': '/assets/gallery/gallery-building.webp',
  'https://i.ibb.co/LDNZRs20/Whats-App-Image-2026-07-15-at-21-54-00.jpg': '/assets/gallery/gallery-xray.webp',
  'https://i.ibb.co/yF8MJHtW/Whats-App-Image-2026-07-15-at-21-54-18.jpg': '/assets/gallery/gallery-doppler.webp',
  'https://i.ibb.co/dwHHgRGT/Whats-App-Image-2026-07-15-at-21-54-31.jpg': '/assets/gallery/gallery-ctscan.webp',
  'https://i.ibb.co/WWfSzsWQ/Whats-App-Image-2026-07-15-at-21-54-56.jpg': '/assets/gallery/gallery-lab.webp',
  'https://i.ibb.co/C3pZ0B6F/Whats-App-Image-2026-07-15-at-21-56-53.jpg': '/assets/gallery/gallery-icu.webp',
  'https://i.ibb.co/kVz7ZjRB/Gemini-Generated-Image-tgc2ghtgc2ghtgc2.png': '/assets/gallery/lobby-interior.webp',
  'https://i.ibb.co/mFRNwLKh/Whats-App-Image-2026-07-15-at-21-27-50-1.jpg': '/assets/gallery/dr-reaz-ahmed.webp',
  'https://i.ibb.co/qFBqg7BS/Whats-App-Image-2026-07-19-at-22-26-35.jpg': '/assets/gallery/dr-manjul-islam.webp',
  'https://i.ibb.co/0VjzQJJv/Whats-App-Image-2026-07-12-at-23-44-59.jpg': '/assets/gallery/raahat-logo.webp',
  'https://imgh.in/host/gy51zz': '/assets/doctors/gy51zz.webp',
  'https://imgh.in/host/vrmz3o': '/assets/doctors/vrmz3o.webp',
  'https://imgh.in/host/c4rxga': '/assets/doctors/c4rxga.webp',
  'https://imgh.in/host/t8dy62': '/assets/doctors/t8dy62.webp',
  'https://imgh.in/host/546q8o': '/assets/doctors/546q8o.webp',
  'https://imgh.in/host/71gij3': '/assets/doctors/71gij3.webp',
  'https://imgh.in/host/uc9l8p': '/assets/doctors/uc9l8p.webp',
  'https://imgh.in/host/l5b1bu': '/assets/doctors/l5b1bu.webp',
  'https://imgh.in/host/zkgxfy': '/assets/doctors/zkgxfy.webp',
  'https://imgh.in/host/2bqscn': '/assets/doctors/2bqscn.webp',
  'https://imgh.in/host/of4fgf': '/assets/doctors/of4fgf.webp',
};

export function getDirectImageUrl(url: string): string {
  if (!url) return DEFAULT_DOCTOR_AVATAR;
  const trimmed = url.trim();
  if (LOCAL_IMAGE_MIRRORS[trimmed]) {
    return LOCAL_IMAGE_MIRRORS[trimmed];
  }
  if (
    trimmed === 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&h=1200&q=95' || 
    trimmed.includes('Whats-App-Image-2026-07-15-at-21-56-53.jpg')
  ) {
    return DEFAULT_DOCTOR_AVATAR;
  }
  // Transform share links like https://ibb.co/HASH to direct image URL https://i.ibb.co/HASH/image.jpg
  const match = trimmed.match(/^https?:\/\/ibb\.co\/([a-zA-Z0-9]+)\/?$/);
  if (match && match[1]) {
    return `https://i.ibb.co/${match[1]}/image.jpg`;
  }
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:') && !trimmed.startsWith('/')) {
    return '/' + trimmed;
  }
  return trimmed;
}

export const staticDoctors: Doctor[] = [
  // Department of Gynaecology & Obstetrics
  { 
    name: 'Dr. Nazrul Islam', 
    specialty: '🤰 Gynaecology & Obstetrics', 
    details: 'Chairman, Raahat Hospital | Senior Consultant – Gynaecology & Obstetrics',
    avatar: '/assets/doctors/gy51zz.webp',
    bio: 'Distinguished healthcare leader and Chairman of Raahat Hospital with over 25 years of clinical excellence in Gynaecology, high-risk obstetrics, and comprehensive women’s health.',
    education: 'MBBS, DGO',
    experience: '25+ years',
    reviews: '99% Patient Approval',
    timings: 'OPD: 11:30 AM (Daily)',
    maxSlots: 20
  },
  { 
    name: 'Dr. S.M.A Zakaria', 
    specialty: '🤰 Gynaecology & Obstetrics', 
    details: 'MS | Consultant Gynaecologist Obstetrician',
    avatar: '/assets/doctors/vrmz3o.webp',
    bio: 'Consultant Gynaecologist and Obstetrician specializing in women’s health, high-risk pregnancy, and obstetric services.',
    education: 'MBBS, MS (O&G)',
    experience: '10+ years',
    reviews: '97% Positive Feedback',
    timings: 'OPD: 2:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Medicine
  { 
    name: 'Dr. Ariful Haque', 
    specialty: '🏥 Medicine', 
    details: 'MD | Consultant Medicine Specialist',
    avatar: '/assets/doctors/c4rxga.webp',
    bio: 'Consultant Medicine Specialist with extensive experience in adult diagnosis, chronic disease, and systemic treatments.',
    education: 'MBBS, MD',
    experience: 'Over 10 years',
    reviews: '98% Patient Approval',
    timings: 'OPD: 3:00 PM (Daily)',
    maxSlots: 10
  },
  { 
    name: 'Dr. Ashif Ikbal', 
    specialty: '🏥 Medicine', 
    details: 'MD | Consultant Medicine & Diabetes Specialist',
    avatar: '/assets/doctors/t8dy62.webp',
    bio: 'Consultant Medicine Specialist with advanced post-graduate training in Diabetes & Metabolic Care.',
    education: 'MBBS, MD',
    experience: 'Over 5 years',
    reviews: '99% Patient Approval',
    timings: 'OPD: 11:00 AM (Daily)',
    maxSlots: 20
  },
  { 
    name: 'Dr. Rimli Kaushik Barua', 
    specialty: '🏥 Medicine', 
    details: 'MD | Consultant Medicine Specialist',
    avatar: '/assets/doctors/546q8o.webp',
    bio: 'Dedicated Consultant Medicine Specialist focused on internal medicine and systemic patient care.',
    education: 'MBBS, MD',
    experience: '8+ years',
    reviews: '97% Patient Trust',
    timings: 'OPD: 11:00 AM (Daily)',
    maxSlots: 20
  },

  // Department of Gen. & Endo-Lap Surgery
  { 
    name: 'Dr. Husni Mubarak Akand', 
    specialty: '✂️ General & Endo-Lap Surgery', 
    details: 'MS, FMS | Endo-Laparoscopic Surgeon',
    avatar: '/assets/doctors/71gij3.webp',
    bio: 'Endo-Laparoscopic Surgeon specializing in minimally invasive laparoscopic procedures and keyhole surgeries.',
    education: 'MBBS, MS, FMS',
    experience: '10+ years',
    reviews: '99% Success Rate',
    timings: 'OPD: 2:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Urology
  { 
    name: 'Dr. Noushim Akram Huda', 
    specialty: '💧 Urology', 
    details: '(MBBS, MS, MCH) | Consultant Urologist & Surgeon',
    avatar: '/assets/doctors/uc9l8p.webp',
    bio: 'Senior Consultant Urologist (MBBS, MS, MCH) specializing in comprehensive urological care, kidney stones, bladder health, prostate therapies, and endo-urological procedures.',
    education: 'MBBS, MS, MCH',
    experience: '8+ years',
    reviews: '99% Success Rate',
    timings: 'OPD: 12:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Neurology
  { 
    name: 'Dr. Khursid Alam', 
    specialty: '🧠 Neurology', 
    details: '(MBBS, MS) | Consultant Neurology Specialist',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Consultant Neurology Specialist (MBBS, MS) providing comprehensive neurological consultations, advanced brain, spine & nerve diagnostics, and specialist clinical care.',
    education: 'MBBS, MS',
    experience: '8+ years',
    reviews: '98% Success Rate',
    timings: 'OPD: 12:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Ophthalmology
  { 
    name: 'Dr. Minhaz Uddin Ahmed', 
    specialty: '👁️ Ophthalmology', 
    details: 'MS | Consultant Ophthalmology Specialist',
    avatar: '/assets/doctors/l5b1bu.webp',
    bio: 'Ophthalmology Specialist specializing in eye care, microsurgery, vision care, and cataracts.',
    education: 'MBBS, MS',
    experience: '9+ years',
    reviews: '97% Success Rate',
    timings: 'OPD: 8:00 AM - 9:30 AM, 1:30 PM & 2:30 PM & 7:00 PM Onward',
    maxSlots: 20
  },

  // Department of Orthopaedics
  { 
    name: 'Dr. Nipuni CH', 
    specialty: '🦴 Orthopaedics', 
    details: 'MS | Consultant Orthopedic Surgeon',
    avatar: '/assets/doctors/zkgxfy.webp',
    bio: 'Consultant Orthopedic Surgeon specializing in bone, joint, trauma, and spine diagnostics.',
    education: 'MBBS, MS',
    experience: '8+ years',
    reviews: '98% Patient Approval',
    timings: 'OPD: 10:00 AM (Daily)',
    maxSlots: 20
  },

  // Department of ENT
  { 
    name: 'Dr. Mohd Abdul Halim', 
    specialty: '👂 ENT', 
    details: 'DLO | Consultant ENT Specialist',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Consultant ENT Specialist dedicated to ear, nose, and throat diagnostic and surgical care.',
    education: 'MBBS, DLO',
    experience: '6+ years',
    reviews: '98% Positive Feedback',
    timings: 'OPD: 1:00 PM (Daily)',
    maxSlots: 20
  },
  { 
    name: 'Dr. Rubia Parbin', 
    specialty: '👂 ENT', 
    details: 'DLO | Consultant ENT Specialist',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Experienced ENT Specialist diagnosing and treating complex auditory, sinus, and throat conditions.',
    education: 'MBBS, DLO',
    experience: '7+ years',
    reviews: '98% Patient Trust',
    timings: 'OPD: 2:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Dermatology
  { 
    name: 'Dr. M.I. Afsar', 
    specialty: '🩺 Dermatology', 
    details: 'MD (Dermatologist) | Skin Specialist',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Consultant Dermatologist specializing in clinical dermatology, skin disorders, and cosmetology.',
    education: 'MBBS, MD',
    experience: '9+ years',
    reviews: '99% Patient Approval',
    timings: 'OPD: 11:00 AM (Only Sunday)',
    maxSlots: 20
  },

  // Department of Neuropsychiatry
  { 
    name: 'Dr. Nivedita Chauhan', 
    specialty: '🧠 Neuropsychiatry', 
    details: 'MD (Neuropsychiatrist) | Specialist',
    avatar: '/assets/doctors/2bqscn.webp',
    bio: 'Expert in Neuropsychiatry, treating complex neurological, cognitive, and mental health conditions.',
    education: 'MBBS, MD',
    experience: '7+ years',
    reviews: '98% Patient Trust',
    timings: 'OPD: 3:00 PM (Daily)',
    maxSlots: 20
  },

  // Department of Gen. Surgery
  { 
    name: 'Dr. Asif Afsar', 
    specialty: '✂️ General Surgery', 
    details: 'MS | Consultant General Surgeon',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Consultant General Surgeon specializing in abdominal operations, trauma, and surgical critical care.',
    education: 'MBBS, MS',
    experience: '9+ years',
    reviews: '96% Success Rate',
    timings: 'OPD: 11:00 AM (Daily)',
    maxSlots: 20
  },

  // Additional Clinical Support
  {
    name: 'Dr. Sudipta Das',
    specialty: '🔬 Pathology',
    details: 'MD | Consultant Pathologist',
    avatar: '/assets/doctors/of4fgf.webp',
    bio: 'Consultant Pathologist focused on accurate histopathology, blood chemistry, and clinical laboratory diagnostics.',
    education: 'MBBS, MD',
    experience: '10+ years',
    reviews: '100% Precision',
    timings: 'OPD: 9:00 AM - 5:00 PM',
    maxSlots: 20
  }
];

export function normalizeSpecialty(str: string): string {
  if (!str) return '';
  const norm = str.replace(/[^\w\s]/g, '')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

  if (norm.includes('orthoped') || norm.includes('orthopaed')) return 'orthopaedics';
  if (norm.includes('gyn') || norm.includes('obstet') || norm.includes('obstret')) return 'gynaecology obstetrics';
  if (norm.includes('ophth') || norm.includes('eye')) return 'ophthalmology';
  if (norm.includes('endo') || (norm.includes('lap') && norm.includes('general'))) return 'general endo lap surgery';
  if (norm.includes('general surgery') || norm.includes('gen surgery')) return 'general surgery';
  if (norm.includes('neuropsychiatry') || norm.includes('mental')) return 'neuropsychiatry';
  if (norm.includes('neuro') && !norm.includes('psychiatry')) return 'neurology';
  if (norm.includes('urolog') || norm.includes('stone')) return 'urology';
  if (norm.includes('medicine') || norm.includes('diabetes')) return 'medicine';
  if (norm.includes('pediatric') || norm.includes('newborn')) return 'pediatrics';
  if (norm.includes('ent') || norm.includes('ear nose')) return 'ent';
  if (norm.includes('patholog') || norm.includes('diagnostic')) return 'pathology';
  if (norm.includes('dermatolog') || norm.includes('skin')) return 'dermatology';

  return norm;
}

export function getDoctorsForSpecialty(specialtyStr: string, doctorsList: Doctor[] = staticDoctors): Doctor[] {
  const target = normalizeSpecialty(specialtyStr);
  if (!target) return [];
  return doctorsList.filter(d => normalizeSpecialty(d.specialty || '') === target);
}

export function getDoctorSlotLimit(doc: Doctor | { name?: string; maxSlots?: number } | string | null | undefined): number {
  if (!doc) return 20;
  if (typeof doc === 'string') {
    const norm = doc.trim().toLowerCase();
    if (norm === 'any specialist' || !norm) return 20;
    if (norm.includes('ariful haque')) return 10;
    const staticMatch = staticDoctors.find(s => s.name.trim().toLowerCase() === norm);
    if (staticMatch && staticMatch.maxSlots) return staticMatch.maxSlots;
    return 20;
  }
  if (doc.name && doc.name.toLowerCase().includes('ariful haque')) {
    return doc.maxSlots === 20 ? 10 : (doc.maxSlots || 10);
  }
  if (doc.maxSlots && typeof doc.maxSlots === 'number') {
    return doc.maxSlots;
  }
  return 20;
}

export function getStoredDoctors(): Doctor[] {
  const withIds = (arr: Doctor[]): Doctor[] => arr.map((d) => {
    const avatar = d.avatar ? getDirectImageUrl(d.avatar) : DEFAULT_DOCTOR_AVATAR;
    const calculatedMaxSlots = getDoctorSlotLimit(d);
    const specSlug = normalizeSpecialty(d.specialty || '').replace(/\s+/g, '-');
    return {
      id: d.id || `local-${(d.name || 'doctor').replace(/\s+/g, '-').toLowerCase()}-${specSlug}`,
      ...d,
      maxSlots: calculatedMaxSlots,
      avatar
    };
  });

  if (typeof window === 'undefined') return withIds(staticDoctors);

  try {
    const parsedDeleted = safeStorage.getJSON<string[]>('raahat_deleted_doctors', []);
    const deletedSet = new Set<string>();
    if (Array.isArray(parsedDeleted)) {
      parsedDeleted.forEach((item: string) => {
        if (item) deletedSet.add(item.toLowerCase().trim());
      });
    }

    const parsed = safeStorage.getJSON<any[]>('raahat_local_doctors', []);
    let currentList: Doctor[] = [];

    if (Array.isArray(parsed) && parsed.length > 0) {
      const localMap = new Map(parsed.map((p: any) => [
        `${p.name?.trim().toLowerCase()}___${normalizeSpecialty(p.specialty || '')}`,
        p
      ]));
      
      const baseStatic = staticDoctors
        .filter(s => {
          const nameKey = s.name.trim().toLowerCase();
          const fullKey = `${nameKey}___${normalizeSpecialty(s.specialty || '')}`;
          const idKey = `local-${s.name.replace(/\s+/g, '-').toLowerCase()}-${normalizeSpecialty(s.specialty || '').replace(/\s+/g, '-')}`;
          return !deletedSet.has(fullKey) && !deletedSet.has(idKey);
        })
        .map(s => {
          const fullKey = `${s.name.trim().toLowerCase()}___${normalizeSpecialty(s.specialty || '')}`;
          if (localMap.has(fullKey)) {
            const localDoc = localMap.get(fullKey);
            return {
              ...s,
              ...localDoc,
              avatar: localDoc.avatar || s.avatar
            };
          }
          return s;
        });

      const staticFullKeys = new Set(staticDoctors.map(s => `${s.name.trim().toLowerCase()}___${normalizeSpecialty(s.specialty || '')}`));
      const customDocs = parsed.filter((p: any) => {
        if (!p || !p.name) return false;
        const fullKey = `${p.name.trim().toLowerCase()}___${normalizeSpecialty(p.specialty || '')}`;
        const idKey = (p.id || '').toLowerCase().trim();
        if (deletedSet.has(fullKey) || (idKey && deletedSet.has(idKey))) return false;
        return !staticFullKeys.has(fullKey);
      });

      currentList = [...baseStatic, ...customDocs];
    }

    if (currentList.length === 0) {
      currentList = staticDoctors.filter(s => {
        const fullKey = `${s.name.trim().toLowerCase()}___${normalizeSpecialty(s.specialty || '')}`;
        const idKey = `local-${s.name.replace(/\s+/g, '-').toLowerCase()}-${normalizeSpecialty(s.specialty || '').replace(/\s+/g, '-')}`;
        return !deletedSet.has(fullKey) && !deletedSet.has(idKey);
      });
    }

    return withIds(currentList);
  } catch {
    return withIds(staticDoctors);
  }
}

export function saveStoredDoctors(docList: Doctor[]) {
  if (typeof window === 'undefined') return;
  try {
    safeStorage.setJSON('raahat_local_doctors', docList);
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to save doctors to storage:", e);
  }
}

export function deleteStoredDoctor(doctorIdOrName: string) {
  if (typeof window === 'undefined') return;
  try {
    const norm = doctorIdOrName.trim().toLowerCase();
    
    let deletedList = safeStorage.getJSON<string[]>('raahat_deleted_doctors', []);
    if (!deletedList.includes(norm)) {
      deletedList.push(norm);
    }
    safeStorage.setJSON('raahat_deleted_doctors', deletedList);

    const current = getStoredDoctors();
    const filtered = current.filter(d => {
      const matchId = (d.id || '').trim().toLowerCase() === norm;
      const matchName = (d.name || '').trim().toLowerCase() === norm;
      return !matchId && !matchName;
    });
    safeStorage.setJSON('raahat_local_doctors', filtered);
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to delete doctor:", e);
  }
}

export function resetStoredDoctors() {
  if (typeof window === 'undefined') return;
  try {
    safeStorage.removeItem('raahat_deleted_doctors');
    safeStorage.setJSON('raahat_local_doctors', staticDoctors);
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to reset doctors:", e);
  }
}
