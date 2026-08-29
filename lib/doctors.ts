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

export function getDirectImageUrl(url: string): string {
  if (!url) return DEFAULT_DOCTOR_AVATAR;
  const trimmed = url.trim();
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
    avatar: 'https://imgh.in/host/gy51zz',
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
    avatar: 'https://imgh.in/host/puwbaf',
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
    avatar: 'https://imgh.in/host/c4rxga',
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
    avatar: 'https://imgh.in/host/t8dy62',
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
    avatar: 'https://imgh.in/host/546q8o',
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
    avatar: 'https://imgh.in/host/71gij3',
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
    avatar: 'https://imgh.in/host/uc9l8p',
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

  // Department of Pediatrics & Neonatology
  { 
    name: 'Dr. Nur Yeasin', 
    specialty: '👶 Pediatrics & Neonatology', 
    details: 'DCH | Pediatrician & Neonatologist',
    avatar: DEFAULT_DOCTOR_AVATAR,
    bio: 'Pediatric specialist focused on neonatal intensive care, child health, and infant wellness.',
    education: 'MBBS, DCH',
    experience: '6+ years',
    reviews: '98% Happy Families',
    timings: 'OPD: 2:30 PM (Daily)',
    maxSlots: 20
  },

  // Department of Ophthalmology
  { 
    name: 'Dr. Minhaz Uddin Ahmed', 
    specialty: '👁️ Ophthalmology', 
    details: 'MS | Consultant Ophthalmology Specialist',
    avatar: 'https://imgh.in/host/l5b1bu',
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
    avatar: 'https://imgh.in/host/zkgxfy',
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
    avatar: 'https://imgh.in/host/2bqscn',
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
    avatar: 'https://imgh.in/host/of4fgf',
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
  // Remove non-alphanumeric characters (including emojis), then trim and lowercase
  let norm = str.replace(/[^\w\s]/g, '')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

  // Standardize common variant spellings
  if (norm.includes('orthoped') || norm.includes('orthopaed')) return 'orthopaedics';
  if (norm.includes('gyn') || norm.includes('obstet') || norm.includes('obstret')) return 'gynaecology obstetrics';
  if (norm.includes('ophth')) return 'ophthalmology';
  if (norm.includes('endo') || (norm.includes('lap') && norm.includes('general'))) return 'general endo lap surgery';
  if (norm.includes('neuropsychiatry')) return 'neuropsychiatry';
  if (norm.includes('neuro') && !norm.includes('psychiatry')) return 'neurology';
  if (norm.includes('urolog')) return 'urology';

  return norm;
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
    const deletedRaw = localStorage.getItem('raahat_deleted_doctors');
    const deletedSet = new Set<string>();
    if (deletedRaw) {
      try {
        const parsedDeleted = JSON.parse(deletedRaw);
        if (Array.isArray(parsedDeleted)) {
          parsedDeleted.forEach((item: string) => {
            if (item) deletedSet.add(item.toLowerCase().trim());
          });
        }
      } catch {}
    }

    const storedRaw = localStorage.getItem('raahat_local_doctors');
    let currentList: Doctor[] = [];

    if (storedRaw) {
      try {
        const parsed = JSON.parse(storedRaw);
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
      } catch {}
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
    localStorage.setItem('raahat_local_doctors', JSON.stringify(docList));
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to save doctors to localStorage:", e);
  }
}

export function deleteStoredDoctor(doctorIdOrName: string) {
  if (typeof window === 'undefined') return;
  try {
    const norm = doctorIdOrName.trim().toLowerCase();
    
    const deletedRaw = localStorage.getItem('raahat_deleted_doctors');
    let deletedList: string[] = [];
    if (deletedRaw) {
      try {
        deletedList = JSON.parse(deletedRaw) || [];
      } catch {}
    }
    if (!deletedList.includes(norm)) {
      deletedList.push(norm);
    }
    localStorage.setItem('raahat_deleted_doctors', JSON.stringify(deletedList));

    const current = getStoredDoctors();
    const filtered = current.filter(d => {
      const matchId = (d.id || '').trim().toLowerCase() === norm;
      const matchName = (d.name || '').trim().toLowerCase() === norm;
      return !matchId && !matchName;
    });
    localStorage.setItem('raahat_local_doctors', JSON.stringify(filtered));
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to delete doctor:", e);
  }
}

export function resetStoredDoctors() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('raahat_deleted_doctors');
    localStorage.setItem('raahat_local_doctors', JSON.stringify(staticDoctors));
    window.dispatchEvent(new Event('raahat_doctors_updated'));
  } catch (e) {
    console.warn("Failed to reset doctors:", e);
  }
}

