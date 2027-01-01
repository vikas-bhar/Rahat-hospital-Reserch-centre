import { staticDoctors as doctors, getDirectImageUrl, getStoredDoctors, normalizeSpecialty, getDoctorSlotLimit } from './lib/doctors';
import { db } from './lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc } from 'firebase/firestore';

import React, { useState, useEffect } from 'react';
import { RaahatLogo } from './components/RaahatLogo';
import { Image } from './components/Image';
import AdminPanel from './components/AdminPanel';
import PublicNotices from './components/PublicNotices';
import DiseaseDirectory from './components/DiseaseDirectory';
import { getDiseasesForSpecialty } from './lib/diseases';
import clinicalCellAnalysis from './assets/images/clinical_cell_analysis_1784461282717.webp';
import modernAmbulance from './assets/images/raahat_ambulance_1784462471197.webp';
import pharmacyMedicine from './assets/images/pharmacy_medicine_1784461309330.webp';
import digitalXrayCard from './assets/images/digital_xray_card_1784461321923.webp';
import icuLabImage from './assets/images/raahat_icu_lab_1784462850766.webp';
import ctScanImage from './assets/images/raahat_ct_scan_infrastructure_1784478585347.webp';
import modularOtImage from './assets/images/raahat_modular_ot_1784478603947.webp';
import { 
  Heart, 
  Stethoscope, 
  Users, 
  Calendar, 
  Phone, 
  ChevronRight, 
  MapPin, 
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
  Ear,
  Navigation,
  Copy,
  MessageCircle,
  CheckCheck,
  Share2,
  CreditCard,
  GraduationCap,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BankPaymentModal from './components/BankPaymentModal';
import PolicyModal, { PolicyTab } from './components/PolicyModal';
import { 
  openPatientWhatsApp, 
  openHospitalDeskWhatsApp, 
  generateWhatsAppReceiptText 
} from './lib/whatsapp';
import { safeStorage } from './lib/safeStorage';
import { sanitizeInput, validateAndCleanPhone, acquireSubmissionLock } from './lib/security';
import { HOSPITAL_CONFIG } from './config/hospital';

// Direct Google Maps URL for Raahat Hospital
const HOSPITAL_MAPS_DIRECT_URL = HOSPITAL_CONFIG.address.googleMapsDirectionsUrl;

function FacebookStyleExpandableBio({ 
  paragraphs,
  initialVisible = 1
}: { 
  paragraphs: (string | React.ReactNode)[]; 
  initialVisible?: number;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMore = paragraphs.length > initialVisible;

  return (
    <div className="space-y-4 text-sm md:text-base text-slate-600 leading-relaxed font-sans">
      {paragraphs.slice(0, isExpanded ? paragraphs.length : initialVisible).map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}

      {hasMore && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="font-bold text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors text-sm md:text-base"
          >
            <span>{isExpanded ? 'Show less' : '... See more'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

// Specialized department structures with custom visual attributes
function DoctorAvatarImage({ src, alt, className = "object-cover object-center", style }: { src: string; alt: string; className?: string; style?: React.CSSProperties }) {
  const fallback = '/default-doctor-avatar.jpg';
  
  const sanitizeAvatar = (val?: string) => {
    if (!val) return fallback;
    const trimmed = val.trim();
    if (
      trimmed === 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&h=1200&q=95' ||
      trimmed.includes('Whats-App-Image-2026-07-15-at-21-56-53.jpg')
    ) {
      return fallback;
    }
    return getDirectImageUrl(trimmed);
  };

  const [imgSrc, setImgSrc] = useState(sanitizeAvatar(src));

  useEffect(() => {
    setImgSrc(sanitizeAvatar(src));
  }, [src]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-100">
      <img 
        src={imgSrc} 
        alt={alt} 
        className={className}
        style={style}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (imgSrc !== fallback) {
            setImgSrc(fallback);
          }
        }}
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

const specialties = [
  { 
    icon: Stethoscope, 
    title: '🏥 General Medicine & Diabetes Care in Nagaon', 
    desc: 'General medicine, chronic disease management, diabetes and wellness care in Nagaon.',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    accent: 'bg-blue-600'
  },
  { 
    icon: Activity, 
    title: '🦴 Orthopaedic Surgery & Trauma Care in Assam', 
    desc: 'Comprehensive bone, joint, spine diagnostics and complex trauma care in Nagaon.',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    accent: 'bg-amber-600'
  },
  { 
    icon: Scissors, 
    title: '✂️ General & Endo-Laparoscopic Surgery Nagaon', 
    desc: 'Minimally invasive keyhole procedures and endo-laparoscopic surgeries.',
    color: 'bg-red-50 text-red-700 border-red-200',
    accent: 'bg-red-600'
  },
  { 
    icon: Baby, 
    title: '👶 Pediatrics & Newborn Care Centre', 
    desc: 'Newborn care, infant wellness, and pediatric critical support in Nagaon.',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    accent: 'bg-rose-500'
  },
  { 
    icon: HeartHandshake, 
    title: '🤰 Gynaecology & Advanced Obstetrics Nagaon', 
    desc: 'Full-spectrum women\'s wellness, advanced maternity, and obstetric care.',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    accent: 'bg-purple-600'
  },
  { 
    icon: Droplets, 
    title: '💧 Urology & Stone Care Clinic Nagaon', 
    desc: 'Expert care for kidney, bladder, prostate, and urinary disorders.',
    color: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accent: 'bg-cyan-600'
  },
  { 
    icon: Scissors, 
    title: '✂️ Advanced General Surgery Nagaon', 
    desc: 'Surgical interventions for major systemic diseases and trauma.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-600'
  },
  { 
    icon: Brain, 
    title: '🧠 Neurology & Brain Health Specialist Nagaon', 
    desc: 'Advanced diagnosis and therapies for brain, nerve, and spinal disorders.',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accent: 'bg-indigo-600'
  },
  { 
    icon: Brain, 
    title: '🧠 Neuropsychiatry & Mental Healthcare', 
    desc: 'Dual care for interrelated neurological conditions and mental health.',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    accent: 'bg-violet-600'
  },
  { 
    icon: Eye, 
    title: '👁️ Ophthalmology & Eye Surgery Nagaon', 
    desc: 'Comprehensive vision correction, cataract surgeries, and retina care.',
    color: 'bg-teal-50 text-teal-700 border-teal-200',
    accent: 'bg-teal-600'
  },
  { 
    icon: Ear, 
    title: '👂 ENT (Ear, Nose & Throat) Specialist', 
    desc: 'Advanced ear, nose, throat, head and neck therapies.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-600'
  },
  { 
    icon: FlaskConical, 
    title: '🔬 24/7 Pathology & Advanced Diagnostics Nagaon', 
    desc: 'Advanced diagnostic screening, laboratory analyses, and comprehensive histopathology services.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accent: 'bg-emerald-600'
  },
  { 
    icon: Sparkles, 
    title: '🩺 Dermatology & Skin Care Clinic', 
    desc: 'Consultant skin care, treatment for skin disorders, allergies, hair, and clinical cosmetology.',
    color: 'bg-pink-50 text-pink-700 border-pink-200',
    accent: 'bg-pink-600'
  }
];

// Official Doctor List is now imported from ../lib/doctors.ts above


// Our Dedicated Staff Gallery Images
const staffGalleryImages = [
  { title: 'Nursing Team', desc: 'Our dedicated nursing staff providing compassionate bedside care and clinical support.', url: '/assets/gallery/staff-nursing.webp' },
  { title: 'Laboratory Team', desc: 'Highly skilled pathologists and biochemists analyzing clinical samples with precision.', url: '/assets/gallery/staff-laboratory.webp' },
  { title: 'Pharmacy Team', desc: 'Expert pharmacists ensuring accurate medication management and patient safety.', url: '/assets/gallery/staff-pharmacy.webp' },
  { title: 'ICU Team', desc: 'Specialized critical care staff providing round-the-clock monitoring and life support.', url: '/assets/gallery/staff-icu.webp' },
  { title: 'CT Scan Team', desc: 'Advanced imaging specialists operating state-of-the-art helical CT scanners.', url: '/assets/gallery/staff-ctscan.webp' },
  { title: 'X-Ray Team', desc: 'Dedicated radiology technicians providing high-precision digital diagnostic imaging.', url: '/assets/gallery/staff-xray.webp' },

];

// Team Gallery Images (Infrastructure & Tech)
const teamGalleryImages = [
  {
    title: 'Advanced Diagnostic Infrastructure',
    role: 'Pharmacy & Medicine',
    category: 'Infrastructure',
    url: pharmacyMedicine,
    desc: 'High-tech pharmaceutical storage and 24/7 precision medicine dispensation systems.'
  },
  {
    title: 'Clinical Pathology & Cell Analysis',
    role: 'Laboratory Tech',
    category: 'Diagnostics',
    url: clinicalCellAnalysis,
    desc: 'Cutting-edge microscopic and biochemical analyzers for cell-level diagnostic accuracy.'
  },
  {
    title: 'Advanced Life Support Systems',
    role: 'ICU Infrastructure',
    category: 'Clinical',
    url: icuLabImage,
    desc: 'Modern ICU patient monitoring, ventilators, and robotic critical care systems.'
  },
  {
    title: 'Rapid Emergency Response',
    role: 'Ambulance Services',
    category: 'Emergency',
    url: modernAmbulance,
    desc: 'Advanced life-support ambulance fleet equipped for mobile critical interventions.'
  },
  {
    title: 'Digital Radiography Suite',
    role: 'X-Ray Facility',
    category: 'Diagnostics',
    url: digitalXrayCard,
    desc: 'High-precision digital X-ray systems for rapid skeletal and systemic imaging.'
  },
  {
    title: 'Next-Gen CT Imaging Center',
    role: 'CT Scan Facility',
    category: 'Diagnostics',
    url: ctScanImage,
    desc: 'Advanced helical CT scanners providing high-resolution cross-sectional diagnostics.'
  },
  {
    title: 'Advanced Surgical Unit',
    role: 'Operation Theater',
    category: 'Surgery',
    url: modularOtImage,
    desc: 'State-of-the-art modular operation theaters equipped for complex endo-laparoscopic procedures.'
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
    answer: "We are located at 9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam - 782002. The hospital is centrally accessible from all parts of Nagaon, Morigaon, Hojai, and Tezpur with a 24/7 emergency ambulance entrance."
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

export default function HospitalLandingPage() {
  // Dynamic Gallery Images & Appointments state
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [dynamicTeamImages, setDynamicTeamImages] = useState<any[]>([]);
  const [dynamicStaffImages, setDynamicStaffImages] = useState<any[]>([]);
  const [dynamicDoctors, setDynamicDoctors] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    // Keep public appointment slot preview local-only so patient PII in Firestore stays strictly admin-only
    const getLocalAppointments = () => {
      return safeStorage.getJSON<any[]>('raahat_local_appointments', []);
    };
    setAppointments(getLocalAppointments());

    const handleLocalApptsUpdate = () => {
      setAppointments(getLocalAppointments());
    };
    window.addEventListener('raahat_appointments_updated', handleLocalApptsUpdate);
    // 1. Hospital gallery
    const getLocalImages = () => {
      const stored = safeStorage.getJSON<any[]>('raahat_local_images', []);
      const filtered = stored.filter((img: any) => img && img.url && !img.url.includes('unsplash.com'));
      return filtered.map((img: any) => ({
        title: 'Raahat Care Facility',
        desc: 'Uploaded hospital gallery view',
        ...img,
        url: getDirectImageUrl(img.url)
      }));
    };

    setGalleryImages(getLocalImages());

    const q = query(collection(db, 'images'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedImages = snapshot.docs.map(doc => ({
        id: doc.id,
        url: getDirectImageUrl(doc.data().url || ''),
        createdAt: doc.data().createdAt,
        title: 'Raahat Care Facility',
        desc: 'Raahat clinical facility update'
      })).filter(img => img.url && !img.url.includes('unsplash.com'));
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
      const local = safeStorage.getJSON<any[]>('raahat_local_team_images', []);
      return local
        .filter((img: any) => img && img.url && !img.url.includes('unsplash.com'))
        .map((img: any) => ({ ...img, url: getDirectImageUrl(img.url) }));
    };

    setDynamicTeamImages(getLocalTeamImages());

    const qTeam = query(collection(db, 'team_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeTeam = onSnapshot(qTeam, (snapshot) => {
      const fetchedTeam = snapshot.docs.map(doc => ({
        id: doc.id,
        url: getDirectImageUrl(doc.data().url || ''),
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
      const local = safeStorage.getJSON<any[]>('raahat_local_staff_images', []);
      return local
        .filter((img: any) => img && img.url && !img.url.includes('unsplash.com'))
        .map((img: any) => ({ ...img, url: getDirectImageUrl(img.url) }));
    };

    setDynamicStaffImages(getLocalStaffImages());

    const qStaff = query(collection(db, 'staff_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeStaff = onSnapshot(qStaff, (snapshot) => {
      const fetchedStaff = snapshot.docs.map(doc => ({
        id: doc.id,
        url: getDirectImageUrl(doc.data().url || ''),
        createdAt: doc.data().createdAt,
        title: doc.data().title || 'Medical Personnel',
        desc: doc.data().desc || 'Raahat clinical staff',
        role: doc.data().role || 'Staff Member',
        category: doc.data().category || 'Clinical'
      })).filter(img => img.url && !img.url.includes('unsplash.com'));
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

    // 3. Doctors subscription and synchronization
    setDynamicDoctors(getStoredDoctors());

    const qDoctors = query(collection(db, 'doctors'), orderBy('createdAt', 'asc'));
    const unsubscribeDoctors = onSnapshot(qDoctors, async (snapshot) => {
      const local = getStoredDoctors();
      if (snapshot.empty) {
        setDynamicDoctors(local);
      } else {
        const fetchedDocs = snapshot.docs.map(doc => {
          const d = doc.data() as any;
          return {
            id: doc.id,
            ...d,
            avatar: d.avatar ? getDirectImageUrl(d.avatar) : 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&h=1200&q=95'
          };
        });
        const fetchedNames = new Set(fetchedDocs.map((d: any) => d.name?.trim().toLowerCase()));
        const merged = [
          ...fetchedDocs,
          ...local.filter((ld: any) => !fetchedNames.has(ld.name?.trim().toLowerCase()))
        ];
        setDynamicDoctors(merged);
      }
    }, (error) => {
      console.warn("Firestore doctors subscription failed. Using local storage fallback.", error);
      setDynamicDoctors(getStoredDoctors());
    });

    const handleLocalDoctorsUpdate = () => {
      setDynamicDoctors(getStoredDoctors());
    };
    window.addEventListener('raahat_doctors_updated', handleLocalDoctorsUpdate);

    return () => {
      unsubscribe();
      unsubscribeTeam();
      unsubscribeStaff();
      unsubscribeDoctors();
      window.removeEventListener('raahat_appointments_updated', handleLocalApptsUpdate);
      window.removeEventListener('raahat_images_updated', handleLocalImagesUpdate);
      window.removeEventListener('raahat_team_images_updated', handleLocalTeamUpdate);
      window.removeEventListener('raahat_staff_images_updated', handleLocalStaffUpdate);
      window.removeEventListener('raahat_doctors_updated', handleLocalDoctorsUpdate);
    };
  }, []);

  // Navigation & Screen States
  const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [selectedTeamCategory, setSelectedTeamCategory] = useState<string>('All');
  const [activeGalleryTab, setActiveGalleryTab] = useState<'infrastructure' | 'staff'>('infrastructure');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showAllSpecialties, setShowAllSpecialties] = useState(false);
  const [showAllDoctors, setShowAllDoctors] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);

  const handleCopyAddress = () => {
    const fullAddress = "Raahat Hospital and Research Centre, 9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 3000);
    }
  };

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    district: '',
    age: '',
    gender: '',
    phone: '',
    email: '',
    specialty: '',
    service: 'General Consultation',
    doctor: '',
    date: '',
    timeSlot: 'Doctor Specific OPD Time',
    paymentPreference: 'online' as 'online' | 'counter',
    consultationFee: HOSPITAL_CONFIG.payment.consultationFeeDefault
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isBankPaymentModalOpen, setIsBankPaymentModalOpen] = useState(false);
  const [confirmedAppointmentData, setConfirmedAppointmentData] = useState<any | null>(null);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [bookingDiseaseSearch, setBookingDiseaseSearch] = useState('');
  const [activePolicy, setActivePolicy] = useState<PolicyTab | null>(null);
  const [paymentBanner, setPaymentBanner] = useState<{ type: 'error' | 'pending' | 'info'; message: string } | null>(null);

  const displayDoctors = (() => {
    // Priority: Use dynamic doctors from Firestore if any exist.
    // Fallback: Use the official static list only if Firestore is empty.
    const raw = dynamicDoctors.length > 0 ? dynamicDoctors : doctors;
    const seen = new Set<string>();
    return raw.filter(d => {
      if (!d || !d.name) return false;
      // Normalize key by combining name and specialty to allow multi-specialty coverage
      const key = `${d.name.trim().toLowerCase()}___${normalizeSpecialty(d.specialty || '')}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  useEffect(() => {
    if (isAppointmentModalOpen) {
      const minDate = getMinBookingDate();
      setFormData(prev => ({
        ...prev,
        date: prev.date && prev.date >= minDate ? prev.date : minDate
      }));
    }
  }, [isAppointmentModalOpen]);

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
        if (currentDoc && normalizeSpecialty(currentDoc.specialty) !== normalizeSpecialty(value) && value !== '') {
          updated.doctor = '';
        }
      } else if (name === 'doctor') {
        // If a specific doctor is selected, auto-populate their specialty and OPD timing
        const selectedDoc = displayDoctors.find(d => d.name === value);
        if (selectedDoc) {
          updated.specialty = selectedDoc.specialty;
          updated.timeSlot = selectedDoc.timings || 'Doctor Specific OPD Time';
        } else {
          updated.timeSlot = 'Doctor Specific OPD Time';
        }
      }
      
      return updated;
    });
  };

  // Helper to calculate minimum booking date (Same-day OPD bookings close after 10:00 AM)
  const getMinBookingDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    if (now.getHours() >= 10) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tYear = tomorrow.getFullYear();
      const tMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const tDay = String(tomorrow.getDate()).padStart(2, '0');
      return `${tYear}-${tMonth}-${tDay}`;
    }
    return todayStr;
  };

  const isTodayPast10AM = () => {
    const now = new Date();
    return now.getHours() >= 10;
  };

  // Helper to calculate booked slots for a doctor on a specific date (Max 20 slots per doctor)
  const getBookedSlotCount = (doctorName: string, dateStr: string) => {
    if (!doctorName || !dateStr) return 0;
    const normDoc = doctorName.trim().toLowerCase();
    return appointments.filter(a => {
      if (a.status === 'Cancelled') return false;
      const docMatch = (a.doctor || '').trim().toLowerCase() === normDoc;
      const dateMatch = a.date === dateStr;
      return docMatch && dateMatch;
    }).length;
  };

  const saveAppointmentRecord = async (
    paymentDetails: {
      paymentStatus: 'Pay at Hospital Counter' | 'Pending Verification';
      paymentMethod: string;
      transactionId?: string;
      amount: number;
      bankName?: string;
      bankVerifiedPreview?: boolean;
    },
    draftOverride?: typeof formData
  ) => {
    setSubmitting(true);
    const activeDraft = draftOverride || formData;

    const phoneValidation = validateAndCleanPhone(activeDraft.phone);
    const cleanAddress = sanitizeInput(activeDraft.address || '');
    const cleanDistrict = sanitizeInput(activeDraft.district || '');
    const combinedAddress =
      cleanDistrict && !cleanAddress.toLowerCase().includes(cleanDistrict.toLowerCase())
        ? `${cleanAddress}${cleanAddress ? ', ' : ''}${cleanDistrict}`
        : cleanAddress;
    const matchedDoc = displayDoctors.find(d => d.name === activeDraft.doctor);
    const resolvedTimeSlot = matchedDoc?.timings || activeDraft.timeSlot || 'Doctor Specific OPD Time';
    const normalizedService = activeDraft.service === 'Follow Up' ? 'Follow Up' : 'General Consultation';

    // Always store public creates as Pending so no client can forge Paid/Confirmed directly in Firestore
    const appointmentData = {
      name: sanitizeInput(activeDraft.name).slice(0, 100),
      address: combinedAddress.slice(0, 250),
      district: cleanDistrict.slice(0, 80),
      age: sanitizeInput(activeDraft.age || '').slice(0, 10),
      gender: sanitizeInput(activeDraft.gender || '').slice(0, 20),
      phone: phoneValidation.cleaned || sanitizeInput(activeDraft.phone),
      email: sanitizeInput(activeDraft.email || '').slice(0, 120),
      specialty: (activeDraft.specialty || matchedDoc?.specialty || 'General OPD').slice(0, 120),
      service: normalizedService,
      doctor: (activeDraft.doctor || 'Any Specialist').slice(0, 120),
      date: activeDraft.date,
      timeSlot: resolvedTimeSlot.slice(0, 160),
      status: 'Pending' as const,
      paymentStatus: paymentDetails.paymentStatus,
      paymentMethod: paymentDetails.paymentMethod.slice(0, 80),
      transactionId: (paymentDetails.transactionId || '').slice(0, 80),
      amount: HOSPITAL_CONFIG.payment.consultationFeeDefault,
      bankName: (paymentDetails.bankName || '').slice(0, 80),
      createdAt: new Date().toISOString()
    };

    let createdId = `RHT-${Date.now().toString().slice(-6)}`;

    try {
      const docRef = await addDoc(collection(db, 'appointments'), appointmentData);
      createdId = docRef.id;
      const fullRecord = {
        id: createdId,
        ...appointmentData,
        bankVerifiedPreview: Boolean(paymentDetails.bankVerifiedPreview)
      };
      setConfirmedAppointmentData(fullRecord);
      setSubmitting(false);
      setFormSubmitted(true);
    } catch (error) {
      console.warn('Failed to save appointment to Firestore, falling back to SafeStorage...', error);
      try {
        const local = safeStorage.getJSON<any[]>('raahat_local_appointments', []);
        createdId = 'local-' + Date.now();
        const fullRecord = {
          id: createdId,
          ...appointmentData,
          bankVerifiedPreview: Boolean(paymentDetails.bankVerifiedPreview)
        };
        local.unshift(fullRecord);
        safeStorage.setJSON('raahat_local_appointments', local);
        window.dispatchEvent(new Event('raahat_appointments_updated'));
        setConfirmedAppointmentData(fullRecord);
        setSubmitting(false);
        setFormSubmitted(true);
      } catch {
        setSubmitting(false);
        alert(`Failed to submit appointment. Please check your network connection or contact our emergency reception at ${HOSPITAL_CONFIG.contacts.emergencyDisplay}.`);
      }
    }
  };

  // Handle submit with full validation & crash prevention
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validation & Input Sanitization
    const nameClean = sanitizeInput(formData.name);
    if (!nameClean || nameClean.length < 2) {
      alert("⚠️ Patient Name Required\n\nPlease enter the patient's full name to book an appointment.");
      return;
    }

    const phoneValidation = validateAndCleanPhone(formData.phone);
    if (!phoneValidation.isValid) {
      alert("⚠️ Invalid Mobile Number\n\nPlease enter a valid 10-digit mobile number (e.g. 9876543210). This is required to send your appointment confirmation token and WhatsApp receipt.");
      return;
    }

    // Double-submission lock (prevents spam and duplicate charges)
    if (!acquireSubmissionLock('appointment_submission_lock', 2500)) {
      return;
    }

    // Enforce 10:00 AM same-day booking cutoff rule
    const minBookingDate = getMinBookingDate();
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    if (formData.date === todayStr && now.getHours() >= 10) {
      alert("⚠️ Same-Day OPD Bookings Closed for Today\n\nSame-day online OPD bookings close at 10:00 AM. Online bookings are now open for tomorrow onwards.");
      return;
    }

    if (formData.date < minBookingDate) {
      alert(`⚠️ Same-Day OPD Bookings Closed for Today\n\nSame-day online OPD bookings close at 10:00 AM. Online bookings are now open for tomorrow onwards. Please select ${minBookingDate} or a later date.`);
      return;
    }

    // Enforce strict slots limit per doctor per date (e.g. 10 for Dr. Ariful Haque, 20 standard or custom)
    if (formData.doctor && formData.doctor !== 'Any Specialist' && formData.date) {
      const slotLimit = getDoctorSlotLimit(formData.doctor);
      const booked = getBookedSlotCount(formData.doctor, formData.date);
      if (booked >= slotLimit) {
        alert(`Slot Limit Full: Dr. ${formData.doctor} has already reached the maximum ${slotLimit} appointment slots limit for ${formData.date}. Please choose another date or consult with another specialist.`);
        return;
      }
    }

    if (formData.paymentPreference === 'online') {
      // Trigger Official Bank Payment Modal
      setIsBankPaymentModalOpen(true);
    } else {
      // Pay at Hospital Registration Counter
      await saveAppointmentRecord({
        paymentStatus: 'Pay at Hospital Counter',
        paymentMethod: 'Hospital Registration Counter',
        transactionId: `COUNTER-${Date.now().toString().slice(-6)}`,
        amount: HOSPITAL_CONFIG.payment.consultationFeeDefault
      });
    }
  };

  const SBIEPAY_DRAFT_STORAGE_KEY = 'raahat_pending_sbiepay_booking';

  const savePendingSbiePayDraft = (merchantOrderNo: string) => {
    try {
      sessionStorage.setItem(
        SBIEPAY_DRAFT_STORAGE_KEY,
        JSON.stringify({
          merchantOrderNo,
          draft: formData,
          savedAt: new Date().toISOString()
        })
      );
    } catch {
      // Ignore storage quota/privacy mode failures
    }
  };

  const clearPendingSbiePayDraft = () => {
    try {
      sessionStorage.removeItem(SBIEPAY_DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage quota/privacy mode failures
    }
  };

  const handlePayAtCounterFromModal = async () => {
    setIsBankPaymentModalOpen(false);
    await saveAppointmentRecord({
      paymentStatus: 'Pay at Hospital Counter',
      paymentMethod: 'Hospital Registration Counter',
      transactionId: `COUNTER-${Date.now().toString().slice(-6)}`,
      amount: HOSPITAL_CONFIG.payment.consultationFeeDefault
    });
  };

  // Handle SBIePay hosted checkout return redirect with server-side double verification
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment_status');
    if (!paymentStatus) return;

    const orderId = params.get('order_id') || '';
    const sbiRef = params.get('sbi_ref') || '';
    const bankRef = params.get('bank_ref') || '';
    const bankCode = params.get('bank_code') || 'SBI';
    const payMode = params.get('pay_mode') || 'Online';
    const paymentMessage = params.get('payment_message') || '';

    // Clear gateway query params immediately so refreshes cannot replay the callback
    window.history.replaceState({}, '', window.location.pathname);

    let savedDraft: { merchantOrderNo?: string; draft?: typeof formData } | null = null;
    try {
      const raw = sessionStorage.getItem(SBIEPAY_DRAFT_STORAGE_KEY);
      if (raw) {
        savedDraft = JSON.parse(raw);
      }
    } catch {
      savedDraft = null;
    }

    const processReturn = async () => {
      const matchesDraft = Boolean(
        savedDraft?.draft &&
        (!savedDraft.merchantOrderNo || !orderId || savedDraft.merchantOrderNo === orderId)
      );

      if (paymentStatus === 'success' && orderId) {
        try {
          const verifyRes = await fetch('/api/sbiepay/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ merchantOrderNo: orderId })
          });
          const contentType = verifyRes.headers.get('content-type') || '';
          const verifyData = contentType.includes('application/json') ? await verifyRes.json() : null;

          if (verifyRes.ok && verifyData?.verified === true) {
            clearPendingSbiePayDraft();
            if (matchesDraft && savedDraft?.draft) {
              setFormData(savedDraft.draft);
              setIsAppointmentModalOpen(true);
              await saveAppointmentRecord(
                {
                  paymentStatus: 'Pending Verification',
                  paymentMethod: `SBIePay (${payMode})`,
                  transactionId: orderId,
                  amount: HOSPITAL_CONFIG.payment.consultationFeeDefault,
                  bankName: bankCode || 'State Bank of India',
                  bankVerifiedPreview: true
                },
                savedDraft.draft
              );
              return;
            }
            setPaymentBanner({
              type: 'info',
              message: `Payment verified by SBIePay (Ref: ${bankRef || verifyData.sbiOrderRefNo || orderId}). Please contact reception if your token slip did not appear.`
            });
            return;
          }

          setPaymentBanner({
            type: 'pending',
            message: `Payment verification for Order ${orderId} is still pending with SBIePay. Do not retry yet; contact reception at ${HOSPITAL_CONFIG.contacts.receptionDisplay} with your order reference.`
          });
          if (matchesDraft && savedDraft?.draft) {
            clearPendingSbiePayDraft();
            setFormData(savedDraft.draft);
            setIsAppointmentModalOpen(true);
            await saveAppointmentRecord(
              {
                paymentStatus: 'Pending Verification',
                paymentMethod: `SBIePay (${payMode})`,
                transactionId: orderId || sbiRef,
                amount: HOSPITAL_CONFIG.payment.consultationFeeDefault,
                bankName: bankCode || 'State Bank of India'
              },
              savedDraft.draft
            );
          }
        } catch {
          setPaymentBanner({
            type: 'pending',
            message: `Could not complete live bank verification for Order ${orderId}. Please confirm your transaction with reception at ${HOSPITAL_CONFIG.contacts.receptionDisplay}.`
          });
        }
        return;
      }

      if (paymentStatus === 'pending') {
        setPaymentBanner({
          type: 'pending',
          message: paymentMessage || `Your SBIePay payment (Order ${orderId || 'N/A'}) is awaiting confirmation from the bank.`
        });
        return;
      }

      clearPendingSbiePayDraft();
      setPaymentBanner({
        type: 'error',
        message: paymentMessage || 'Online payment was cancelled or could not be completed. No booking was charged—you may try again or pay at the hospital counter.'
      });
    };

    processReturn();
  }, []);

  const handleResetForm = () => {
    setFormData({
      name: '',
      address: '',
      district: '',
      age: '',
      gender: '',
      phone: '',
      email: '',
      specialty: '',
      service: 'General Consultation',
      doctor: '',
      date: '',
      timeSlot: 'Doctor Specific OPD Time',
      paymentPreference: 'online',
      consultationFee: HOSPITAL_CONFIG.payment.consultationFeeDefault
    });
    setFormSubmitted(false);
    setConfirmedAppointmentData(null);
    setCopiedWhatsApp(false);
    setBookingDiseaseSearch('');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 overflow-y-auto overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {paymentBanner && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-2xl px-4 py-3 rounded-2xl shadow-xl border flex items-start justify-between gap-3 text-xs sm:text-sm ${
            paymentBanner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : paymentBanner.type === 'pending'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <p className="font-semibold leading-snug">{paymentBanner.message}</p>
          <button
            type="button"
            onClick={() => setPaymentBanner(null)}
            aria-label="Dismiss payment notice"
            className="p-1 rounded-lg hover:bg-black/5 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HEADER SECTION */}
      <header className="px-4 sm:px-6 h-14 sm:h-[58px] flex items-center border-b bg-white/95 backdrop-blur-md fixed top-0 left-0 right-0 z-50 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
          <a href="/" className="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer select-none group min-w-0" title="Raahat Hospital Home">
            <RaahatLogo className="h-11 w-11 sm:h-12 sm:w-12 md:h-14 md:w-14 shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col min-w-0">
              <span className="font-black text-[#0B4DA2] tracking-tight text-base sm:text-lg md:text-2xl font-outfit leading-none truncate">
                Raahat Hospital
              </span>
              <span className="font-bold text-[#1DB554] text-[9px] sm:text-[10px] md:text-xs tracking-wider uppercase mt-0.5 sm:mt-1 font-sans truncate">
                &amp; Research Center
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 font-semibold text-xs xl:text-sm">
            <a href="#home" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Home</a>
            <a href="#about" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">About Us</a>
            <a href="#specialties" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Departments</a>
            <a href="#diseases-directory" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">A–Z Diseases</a>
            <a href="#doctors" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Doctors</a>
            <a href="#hospital-address" className="text-slate-600 hover:text-blue-600 transition flex items-center gap-1 whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" /> Address
            </a>
            <a href="#team-gallery" className="hidden xl:inline text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Team Gallery</a>
            <a href="#services" className="hidden xl:inline text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Services</a>
            <a href="#contact" className="text-slate-600 hover:text-blue-600 transition whitespace-nowrap shrink-0">Contact</a>
            <button 
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="text-slate-600 hover:text-blue-600 transition font-semibold cursor-pointer whitespace-nowrap shrink-0 py-1.5"
            >
              Sign In
            </button>
          </nav>

          {/* Action Button */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button 
              type="button"
              onClick={() => setIsAppointmentModalOpen(true)}
              className="bg-blue-600 text-white px-5 py-2.5 min-h-[42px] rounded-full font-bold text-xs xl:text-sm hover:bg-blue-700 shadow-md shadow-blue-100 hover:shadow-lg transition inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Book Appointment</span>
            </button>
          </div>

          {/* Mobile quick actions + menu toggle */}
          <div className="lg:hidden flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsAppointmentModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 min-h-[40px] rounded-full font-bold text-xs shadow-xs transition inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Book</span>
            </button>
            <button 
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="w-10 h-10 flex items-center justify-center text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-xl transition focus:outline-none cursor-pointer shrink-0"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAV DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="lg:hidden fixed top-14 sm:top-[58px] left-0 right-0 max-h-[calc(100dvh-3.5rem)] overflow-y-auto bg-white border-b shadow-xl z-50 px-5 py-5 space-y-4"
          >
            <nav className="flex flex-col space-y-1 font-semibold text-slate-700">
              <a href="#home" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Home</a>
              <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">About Us</a>
              <a href="#specialties" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Departments</a>
              <a href="#diseases-directory" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">A–Z Diseases &amp; Doctors</a>
              <a href="#doctors" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Doctors</a>
              <a href="#hospital-address" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition flex items-center gap-1.5 text-blue-700">
                <MapPin className="w-4 h-4 text-blue-600" /> Hospital Address &amp; Location
              </a>
              <a href="#team-gallery" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Team Gallery</a>
              <a href="#services" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Services</a>
              <a href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition">Contact</a>
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAdminModalOpen(true);
                }}
                className="py-2 px-2 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition text-left font-semibold cursor-pointer"
              >
                Sign In
              </button>
            </nav>
            <div className="pt-4 border-t flex flex-col gap-3">
              <button 
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsEmergencyModalOpen(true);
                }}
                className="w-full min-h-[46px] bg-rose-50 border border-rose-100 text-rose-600 font-bold py-3 px-4 rounded-full text-center hover:bg-rose-100 transition flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Emergency Call</span>
              </button>
              <button 
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAppointmentModalOpen(true);
                }}
                className="w-full min-h-[46px] bg-blue-600 text-white font-bold py-3 px-4 rounded-full text-center hover:bg-blue-700 shadow-md transition flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Book Appointment</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO SECTION */}
      <section id="home" className="relative isolate px-4 sm:px-6 pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:py-24 overflow-hidden" suppressHydrationWarning={true}>
        {/* Hospital building aerial video wallpaper */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <video
            src="/assets/hero-video.mp4"
            poster="/assets/hero-poster.webp"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="Raahat Hospital and Research Centre Building Tour"
            className="w-full h-full object-cover object-center opacity-100 filter-none"
          />
        </div>

        <div className="max-w-7xl mx-auto flex justify-start lg:justify-start relative z-10">
          {/* Transparent content container */}
          <div className="max-w-3xl lg:max-w-2xl space-y-4 sm:space-y-6 text-left bg-transparent p-0 border-none">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-blue-700 text-[11px] sm:text-xs md:text-sm font-semibold tracking-wide shadow-sm">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-blue-600 text-blue-600 animate-pulse shrink-0" />
              <span>Multi-Specialty Hospital · Care 4 Cure</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight font-outfit">
              Multi-Specialty Hospital in Nagaon, Assam | <span className="text-blue-600">Raahat Hospital &amp; Research Centre</span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-slate-800 leading-relaxed max-w-2xl font-sans font-medium">
              Delivering advanced, patient-centered healthcare with experienced specialists, 
              modern medical technology, and compassionate care for every stage of life.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2 sm:pt-4">
              <button 
                type="button"
                onClick={() => setIsAppointmentModalOpen(true)}
                className="w-full sm:w-auto min-h-[46px] bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 hover:shadow-lg transition-all inline-flex items-center justify-center gap-2 group text-sm whitespace-nowrap cursor-pointer"
              >
                <Calendar className="w-4 h-4 shrink-0 group-hover:rotate-12 transition-transform" />
                <span>Book Appointment</span>
                <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>
              <a 
                href="#doctors"
                className="w-full sm:w-auto min-h-[46px] bg-white border border-slate-200 text-slate-800 px-6 py-3 rounded-full font-bold hover:bg-slate-50 shadow-sm transition inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap"
              >
                <Stethoscope className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Meet Our Doctors</span>
              </a>
              <button 
                id="hero-emergency-btn"
                type="button"
                onClick={() => setIsEmergencyModalOpen(true)}
                className="w-full sm:w-auto min-h-[46px] bg-[#b70826] hover:bg-[#9c061f] text-white border border-[#edeaea] px-6 py-3 rounded-full font-bold transition inline-flex items-center justify-center gap-2 shadow-lg shadow-rose-950/10 text-sm whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Emergency</span>
              </button>
            </div>

            {/* STATS LISTED */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-6 sm:pt-8 border-t border-slate-200/80 w-full text-left max-w-md">
              <div>
                <h4 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">2+</h4>
                <p className="text-[9px] sm:text-[10px] md:text-xs font-black text-slate-900 uppercase tracking-wider mt-1">2+ YEARS OF TRUST</p>
              </div>
              <div>
                <h4 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">35+</h4>
                <p className="text-[9px] sm:text-[10px] md:text-xs font-black text-slate-900 uppercase tracking-wider mt-1">35+ SPECIALTIES</p>
              </div>
              <div>
                <h4 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight font-outfit">17+</h4>
                <p className="text-[9px] sm:text-[10px] md:text-xs font-black text-slate-900 uppercase tracking-wider mt-1">17+ DOCTORS</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PUBLIC NOTICES / BULLETINS BOARD */}
      <div className="bg-slate-50 border-y border-slate-100 py-4 sm:py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <PublicNotices />
        </div>
      </div>

      {/* SPECIALTIES SECTION */}
      <section id="specialties" className="px-4 sm:px-6 py-14 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-block bg-blue-50 text-blue-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">SPECIALTIES</div>
            <h2 className="text-3xl md:text-5xl font-serif text-slate-900 leading-tight">Care across every stage of life</h2>
            <p className="text-base text-slate-500 mt-4 leading-relaxed font-sans">
              Explore our specialized departments, each led by experienced consultants.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(showAllSpecialties ? specialties : specialties.slice(0, 3)).map((spec, i) => {
              const specDiseases = getDiseasesForSpecialty(spec.title);
              return (
                <div 
                  key={i} 
                  className={`${spec.color} p-6 rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between relative overflow-hidden`}
                >
                  {/* Accent line */}
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${spec.accent} transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300`}></div>
                  
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 bg-white shadow-sm group-hover:scale-110 group-hover:rotate-3`}>
                        <spec.icon className={`w-6 h-6 ${spec.color.split(' ').find(c => c.startsWith('text-'))}`} />
                      </div>
                      {specDiseases.length > 0 && (
                        <span className="bg-white/90 text-slate-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-black/5 shadow-2xs">
                          {specDiseases.length} Conditions Treated
                        </span>
                      )}
                    </div>
                    <h4 className={`text-xl font-serif font-bold mb-2 transition text-slate-900 group-hover:text-inherit`}>{spec.title}</h4>
                    <p className="text-sm opacity-80 leading-relaxed mb-4 font-sans line-clamp-3">{spec.desc}</p>

                    {specDiseases.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {specDiseases.slice(0, 4).map((d) => (
                          <span
                            key={d.name}
                            className="text-[10px] font-bold bg-white/80 text-slate-800 px-2 py-0.5 rounded-md border border-black/5"
                          >
                            {d.name}
                          </span>
                        ))}
                        {specDiseases.length > 4 && (
                          <span className="text-[10px] font-bold text-slate-700 px-1.5 py-0.5">
                            +{specDiseases.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-auto pt-3 border-t border-black/5">
                    <button 
                      type="button"
                      onClick={() => {
                        setSelectedDepartment(spec.title);
                        document.getElementById('doctors')?.scrollIntoView({ behavior: 'auto' });
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1 group/btn cursor-pointer hover:bg-white/60 transition whitespace-nowrap"
                    >
                      <span>View Doctors</span>
                      <ChevronRight className="w-4 h-4 shrink-0 group-hover/btn:translate-x-0.5 transition-transform" />
                    </button>

                    {specDiseases.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDepartment(spec.title);
                          document.getElementById('diseases-directory')?.scrollIntoView({ behavior: 'auto' });
                        }}
                        className="min-h-[38px] text-xs font-extrabold bg-white/90 hover:bg-white text-slate-800 px-3.5 py-1.5 rounded-full border border-black/10 transition inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                      >
                        See A–Z Diseases
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Show More / Show Less Button */}
          {specialties.length > 3 && (
            <div className="mt-10 text-center">
              <button 
                type="button"
                onClick={() => setShowAllSpecialties(!showAllSpecialties)}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-7 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer group whitespace-nowrap"
              >
                <span>{showAllSpecialties ? 'Show Less Specialties' : `Show More (${specialties.length - 3} More)`}</span>
                <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-300 ${showAllSpecialties ? '-rotate-90' : 'rotate-90'}`} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* A-Z DISEASES & DIRECT SPECIALIST FINDER */}
      <DiseaseDirectory
        doctors={displayDoctors}
        activeDepartmentFilter={selectedDepartment}
        onBookDiseaseAppointment={(specialtyTitle, doctorName, diseaseName) => {
          setBookingDiseaseSearch(diseaseName);
          setFormData((prev) => ({
            ...prev,
            specialty: specialtyTitle,
            doctor: doctorName,
            service: 'General Consultation'
          }));
          setIsAppointmentModalOpen(true);
        }}
        onViewDoctorProfile={(doc) => setSelectedDoctor(doc)}
      />



      {/* OUR DOCTORS SECTION */}
      <section id="doctors" className="px-6 py-16 bg-gradient-to-b from-white to-slate-50/40 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.03),transparent)] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-8">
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
                  type="button"
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 border cursor-pointer inline-flex items-center justify-center whitespace-nowrap ${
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
                    type="button"
                    key={dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap snap-start border shrink-0 transition-all inline-flex items-center justify-center cursor-pointer ${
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
          {(() => {
            const filteredDoctors = displayDoctors.filter(doc => {
              if (selectedDepartment === 'All') return true;
              const normalizedSelected = normalizeSpecialty(selectedDepartment);
              const normalizedDoc = normalizeSpecialty(doc.specialty);
              
              // Use strict equality for reliable mapping, matching each doctor only to their designated department
              return normalizedDoc === normalizedSelected;
            });

            const visibleDoctors = showAllDoctors ? filteredDoctors : filteredDoctors.slice(0, 6);

            return (
              <>
                {filteredDoctors.length === 0 ? (
                  <div className="col-span-full py-16 px-6 text-center bg-white border border-slate-200/80 rounded-3xl shadow-xs max-w-lg mx-auto">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
                      <Stethoscope className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-1 font-outfit">No Doctors Listed Under {selectedDepartment}</h4>
                    <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
                      Consultant schedule for this department is currently being updated. You can view all available hospital consultants or schedule an OPD consultation.
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                      <button 
                        type="button"
                        onClick={() => setSelectedDepartment('All')}
                        className="min-h-[42px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-full transition shadow-sm inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                      >
                        View All Specialists
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsAppointmentModalOpen(true)}
                        className="min-h-[42px] bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-5 py-2.5 rounded-full transition inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                      >
                        Book General OPD
                      </button>
                    </div>
                  </div>
                ) : (
                  <motion.div 
                    layout 
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8"
                  >
                    <AnimatePresence mode="popLayout">
                      {visibleDoctors.map((doc) => (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          key={doc.id || `${doc.name}-${doc.specialty}`} 
                          className="bg-white border border-slate-200/60 p-4 sm:p-6 rounded-2xl sm:rounded-3xl hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                        >
                          <div className="flex-1 flex flex-col">
                            <div 
                              onClick={() => setSelectedDoctor(doc)}
                              className="relative w-full aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-100 bg-slate-50 cursor-pointer mb-4 group-hover:shadow-md transition-all duration-500 shrink-0"
                            >
                              <DoctorAvatarImage 
                                src={doc.avatar || (doc as any).image || ''} 
                                alt={doc.name} 
                                className="object-cover object-center w-full h-full transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute top-3 left-3 z-10">
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold backdrop-blur-sm px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                                    doc.availableToday !== false
                                      ? 'bg-emerald-600/95 text-white'
                                      : 'bg-rose-600/95 text-white'
                                  }`}
                                >
                                  {doc.availableToday !== false ? (
                                    <>
                                      <Check className="w-3 h-3 shrink-0" />
                                      <span>Available Today</span>
                                    </>
                                  ) : (
                                    <>
                                      <X className="w-3 h-3 shrink-0" />
                                      <span>Not Available</span>
                                    </>
                                  )}
                                </span>
                              </div>
                              <div className="absolute top-3 right-3 z-10">
                                <span className="inline-block text-[10px] font-extrabold bg-blue-600/95 text-white backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                  {getDoctorSlotLimit(doc)} Slots Max
                                </span>
                              </div>
                            </div>

                            <h4 
                              onClick={() => setSelectedDoctor(doc)}
                              className="text-lg sm:text-xl font-extrabold text-slate-900 font-outfit tracking-tight hover:text-blue-600 cursor-pointer transition duration-200 leading-snug"
                            >
                              {doc.name}
                            </h4>
                            <p className="text-blue-600 text-[11px] sm:text-xs font-bold uppercase tracking-wider mt-1 mb-1">{doc.specialty}</p>
                            <p className="text-slate-600 text-xs font-medium leading-relaxed mb-2.5 line-clamp-2">{doc.details}</p>

                            {/* Education & Experience */}
                            <div className="space-y-1.5 mb-3 text-xs">
                              {doc.education && (
                                <div className="flex items-start gap-1.5 text-slate-700 font-semibold">
                                  <GraduationCap className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                  <span className="leading-snug">{doc.education}</span>
                                </div>
                              )}
                              {doc.experience && (
                                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                                  <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span>{doc.experience}</span>
                                </div>
                              )}
                            </div>

                            {(() => {
                              const docDiseases = getDiseasesForSpecialty(doc.specialty);
                              if (docDiseases.length === 0) return null;
                              return (
                                <div className="mb-3 pt-2 border-t border-slate-100">
                                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                                    Treats ({docDiseases.length} Conditions):
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {docDiseases.slice(0, 3).map((d) => (
                                      <span
                                        key={d.name}
                                        className="text-[10px] font-semibold bg-blue-50/70 text-blue-800 px-2 py-0.5 rounded-md border border-blue-100/80"
                                      >
                                        {d.name}
                                      </span>
                                    ))}
                                    {docDiseases.length > 3 && (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedDoctor(doc)}
                                        className="text-[10px] font-bold text-blue-600 hover:underline px-1 cursor-pointer"
                                      >
                                        +{docDiseases.length - 3} more
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                          
                          <div className="space-y-2.5 pt-3 border-t border-slate-100 mt-auto">
                            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold bg-slate-50/90 border-slate-100">
                              <span className="text-slate-600 uppercase tracking-wider text-[10px]">Today&apos;s OPD</span>
                              {doc.availableToday !== false ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span>Doctor Available</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-rose-600">
                                  <X className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                  <span>Not Available Today</span>
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-700 flex items-center justify-between font-semibold bg-slate-50 p-2 sm:p-2.5 rounded-xl border border-slate-100">
                              <span className="flex items-center gap-1.5 text-blue-700 text-[11px] sm:text-xs truncate max-w-[70%]">
                                <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" /> <span className="truncate">{doc.timings}</span>
                              </span>
                              <span className="text-[9px] sm:text-[10px] bg-blue-100 text-blue-800 px-1.5 sm:px-2 py-0.5 rounded font-black uppercase shrink-0">
                                {getDoctorSlotLimit(doc)} Slots
                              </span>
                            </div>
                            <div className="flex gap-2.5">
                              <button 
                                type="button"
                                onClick={() => setSelectedDoctor(doc)}
                                className="flex-1 min-h-[42px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 px-3 rounded-full transition inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                              >
                                Profile
                              </button>
                              <button 
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, specialty: doc.specialty, doctor: doc.name }));
                                  setIsAppointmentModalOpen(true);
                                }}
                                className="flex-1 min-h-[42px] bg-blue-600 text-white font-extrabold text-xs py-2.5 px-3 rounded-full hover:bg-blue-700 transition shadow-sm hover:shadow-md hover:shadow-blue-500/10 inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                              >
                                Book Slot
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* Show More / Show Less Button for Doctors */}
                {filteredDoctors.length > 6 && (
                  <div className="mt-10 text-center">
                    <button 
                      type="button"
                      onClick={() => setShowAllDoctors(!showAllDoctors)}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-7 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer group whitespace-nowrap"
                    >
                      <span>{showAllDoctors ? 'Show Less Doctors' : `Show More Specialists (${filteredDoctors.length - 6} More)`}</span>
                      <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-300 ${showAllDoctors ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                  </div>
                )}
              </>
            );
          })()}

          <div className="text-center mt-12 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <button 
              type="button"
              onClick={() => setIsAppointmentModalOpen(true)}
              className="w-full sm:w-auto min-h-[48px] bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3.5 rounded-full transition inline-flex items-center justify-center gap-2 text-sm shadow-md shadow-blue-500/20 whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Book Appointment / Consultation</span>
            </button>
            <a 
              href="#hospital-address"
              className="w-full sm:w-auto min-h-[48px] bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/80 font-bold px-7 py-3.5 rounded-full transition inline-flex items-center justify-center gap-2 text-sm shadow-2xs whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Hospital Address & Location</span>
            </a>
          </div>

          {/* DEDICATED APPOINTMENT ADDRESS & LOCATION CARD */}
          <div id="hospital-address" className="mt-14 max-w-4xl mx-auto scroll-mt-24">
            <div className="bg-gradient-to-br from-white to-blue-50/40 rounded-3xl border border-blue-100/80 p-6 md:p-8 shadow-lg shadow-blue-500/5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-150">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="inline-block bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                      Hospital Location &amp; Physical Address
                    </div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 font-outfit">
                      Raahat Hospital, Nagaon
                    </h3>
                    <p className="text-sm font-semibold text-slate-600 mt-0.5">
                      9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002
                    </p>
                  </div>
                </div>

                <a 
                  href="https://www.google.com/maps/search/?api=1&query=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition inline-flex items-center gap-2 shadow-sm shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open in Google Maps
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-left">
                <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/60">
                  <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider mb-1">OPD Consultation</p>
                  <p className="text-xs font-bold text-slate-900">10:00 AM — 8:00 PM</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Doctor-specific OPD schedules</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/60">
                  <p className="text-[10px] font-extrabold text-rose-600 uppercase tracking-wider mb-1">24×7 Emergency</p>
                  <a href="tel:+917002430726" className="text-xs font-bold text-rose-600 hover:underline block">
                    +91 70024 30726
                  </a>
                  <p className="text-[11px] text-slate-500 mt-0.5">Trauma, ICU &amp; Ambulance</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/60">
                  <p className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider mb-1">Reception &amp; Inquiries</p>
                  <a href="tel:+918638338913" className="text-xs font-bold text-emerald-700 hover:underline block">
                    +91 86383 38913
                  </a>
                  <p className="text-[11px] text-slate-500 mt-0.5">Appointment verification</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {(showAllServices ? hospitalServices : hospitalServices.slice(0, 8)).map((service, i) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={service.title || i} 
                  className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 hover:border-blue-500/10 shadow-sm hover:shadow-lg transition duration-300 group flex flex-col justify-start"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-6 transition duration-300 group-hover:bg-blue-100 group-hover:text-blue-700">
                    <service.icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-serif font-medium text-slate-900 mb-2 group-hover:text-blue-600 transition">{service.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed font-sans">{service.desc}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Show More / Show Less Button */}
          {hospitalServices.length > 8 && (
            <div className="mt-12 text-center">
              <button 
                type="button"
                onClick={() => setShowAllServices(!showAllServices)}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group whitespace-nowrap"
              >
                <span>{showAllServices ? 'Show Less Services' : `Show More Services (${hospitalServices.length - 8} More)`}</span>
                <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-300 ${showAllServices ? '-rotate-90' : 'rotate-90'}`} />
              </button>
            </div>
          )}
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
                  src="/assets/gallery/lobby-interior.webp" 
                  alt="Raahat Hospital lobby interior"
                  fill
                  unoptimized
                  quality={100}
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

          {/* DR. NAZRUL ISLAM (CHAIRMAN) SECTION */}
          <div className="pt-16 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Image */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 aspect-[4/5] w-full group">
                  <Image 
                    src="/assets/doctors/gy51zz.webp" 
                    alt="Dr. Nazrul Islam - Chairman, Raahat Hospital"
                    fill
                    unoptimized
                    quality={100}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-slate-200/80 shadow-sm">
                    <p className="text-xs font-bold text-slate-900">Dr. Nazrul Islam</p>
                    <p className="text-[11px] text-blue-700 font-semibold">Chairman & Senior Consultant</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Bio */}
              <div className="lg:col-span-7 space-y-6 text-left order-1 lg:order-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-block bg-blue-50 text-blue-800 border border-blue-200/60 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    CHAIRMAN, RAAHAT HOSPITAL
                  </div>
                  <div className="inline-block bg-amber-50 text-amber-800 border border-amber-200/60 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    25+ Years of Clinical Excellence
                  </div>
                </div>

                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-slate-900 font-outfit tracking-tight leading-tight">
                    Dr. Nazrul Islam
                  </h3>
                  <p className="text-sm md:text-base font-bold text-blue-700 mt-1 font-sans">
                    Senior Consultant – Gynaecology & Obstetrics
                  </p>
                </div>

                <FacebookStyleExpandableBio
                  paragraphs={[
                    "With over 25 years of experience in Gynaecology and Obstetrics, Dr. Nazrul Islam is a distinguished healthcare leader and the Chairman of Raahat Hospital. Throughout his career, he has been dedicated to providing exceptional care for women, combining extensive clinical expertise with compassion and integrity.",
                    "Dr. Nazrul Islam specializes in comprehensive women's healthcare, including pregnancy care, high-risk obstetrics, gynecological disorders, infertility evaluation, preventive health, and advanced women's wellness services. His patient-centered approach, accurate diagnosis, and commitment to clinical excellence have earned him the trust and respect of thousands of patients.",
                    "As the Chairman of Raahat Hospital, he is committed to building a center of excellence that delivers high-quality, ethical, and affordable healthcare. Under his leadership, the hospital continues to embrace modern medical technology, skilled professionals, and international standards of patient care to ensure the best possible outcomes.",
                    "Recognized for his professionalism, leadership, and dedication, Dr. Nazrul Islam remains committed to advancing women's health and inspiring excellence in healthcare."
                  ]}
                  initialVisible={1}
                />

                {/* Quote highlight */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/90 to-indigo-50/70 border border-blue-100 text-blue-950 font-semibold text-sm italic flex items-center gap-3">
                  <span className="text-blue-500 text-2xl font-serif leading-none">&ldquo;</span>
                  <span>25+ Years of Trusted Care, Compassion, and Commitment to Women&apos;s Health.</span>
                </div>
              </div>
            </div>
          </div>

          {/* DR. REAZ UDDIN AHMED SECTION */}
          <div className="pt-16 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Image */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 aspect-[4/5] w-full group">
                  <Image 
                    src="/assets/gallery/dr-reaz-ahmed.webp" 
                    alt="Dr. Reaz Uddin Ahmed"
                    fill
                    unoptimized
                    quality={100}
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
                <FacebookStyleExpandableBio
                  paragraphs={[
                    "Dr. Reaz Uddin Ahmed is a distinguished anesthesiologist with more than twenty years of experience in clinical practice. Throughout his medical career, he has been committed to providing safe, compassionate, and patient-centered care, earning the trust and respect of patients, colleagues, and the wider healthcare community.",
                    "Beyond his achievements in medicine, Dr. Ahmed is also a visionary entrepreneur and educationist. Guided by a strong belief in the transformative power of education, he has played a leading role in establishing and supporting numerous educational institutions. His efforts have created valuable opportunities for students and contributed significantly to the advancement of quality education in his community.",
                    "Combining professional excellence with social responsibility, Dr. Ahmed has dedicated his life to serving humanity through healthcare, education, and leadership. His unique ability to bridge the fields of medicine and entrepreneurship has enabled him to make a lasting impact on both individual lives and institutional development."
                  ]}
                  initialVisible={1}
                />
              </div>
            </div>
          </div>

          {/* DR. MONJUL ISLAM SECTION */}
          <div className="pt-16 border-t border-slate-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Image */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 aspect-[4/5] w-full group">
                  <Image 
                    src="/assets/gallery/dr-manjul-islam.webp" 
                    alt="Dr. Monjul Islam"
                    fill
                    unoptimized
                    quality={100}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Right Column: Bio */}
              <div className="lg:col-span-7 space-y-6 text-left order-1 lg:order-2">
                <div className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  EXECUTIVE DIRECTOR
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-slate-900 font-outfit tracking-tight leading-tight">
                  Dr. Monjul Islam
                </h3>
                <FacebookStyleExpandableBio
                  paragraphs={[
                    "Dr. Monjul Islam is a visionary healthcare leader and the Executive Director of Raahat Hospital, dedicated to building a patient-first healthcare ecosystem based on compassion, excellence, and innovation. With a strong commitment to quality medical services and ethical healthcare practices, he has played a vital role in the growth and development of the hospital.",
                    "Under his leadership, Raahat Hospital continues to enhance its clinical standards, modern infrastructure, and patient care experience, ensuring accessible and affordable healthcare for the community. His focus on continuous improvement, advanced medical technology, and a highly skilled healthcare team reflects his mission to provide world-class treatment with a human touch.",
                    "Driven by integrity, leadership, and a passion for serving society, Dr. Monjul Islam remains committed to transforming healthcare and improving the lives of patients through excellence in medical care and compassionate service."
                  ]}
                  initialVisible={1}
                />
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
      <section id="gallery" className="px-6 py-20 bg-slate-50 border-y border-slate-100">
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
              type="button"
              onClick={() => setActiveGalleryTab('infrastructure')}
              className={`min-h-[42px] px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-all duration-300 border inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeGalleryTab === 'infrastructure'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100/80'
                  : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              🏢 Infrastructure & Care Spaces
            </button>
            <button
              type="button"
              onClick={() => setActiveGalleryTab('staff')}
              className={`min-h-[42px] px-5 py-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-all duration-300 border inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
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
                    { title: 'Raahat Hospital Building', desc: 'The modern multi-story glass facade, yellow architectural pillars, and main entrance of Raahat Hospital and Research Centre.', url: '/assets/gallery/gallery-building.webp' },
                    { title: 'Digital X-Ray Unit', desc: 'Modern high-frequency digital radiography for rapid and accurate diagnosis.', url: '/assets/gallery/gallery-xray.webp' },
                    { title: 'Color Doppler Ultrasound', desc: 'Advanced non-invasive diagnostic scanning with real-time multi-dimensional imaging.', url: '/assets/gallery/gallery-doppler.webp' },
                    { title: 'Advanced CT Scan Facility', desc: 'State-of-the-art computed tomography imaging offering comprehensive diagnostic details.', url: '/assets/gallery/gallery-ctscan.webp' },
                    { title: 'Laboratory', desc: 'Fully automated medical lab providing complete range of pathology and bio-tests.', url: '/assets/gallery/gallery-lab.webp' },
                    { title: 'ICU', desc: 'Modern outpatient department seating area and professional registration desk.', url: '/assets/gallery/gallery-icu.webp' }
                  ].map((img, i) => (
                    <div key={i} className="group relative rounded-3xl overflow-hidden h-72 shadow-md border bg-slate-100">
                      <Image 
                        src={img.url}
                        alt={img.desc} 
                        fill 
                        unoptimized
                        quality={100}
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
                        priority
                        unoptimized
                        quality={100}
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

      {/* CORE VALUES SECTION */}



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
              { id: 'Clinical', label: 'Advanced Tech' },
              { id: 'Surgery', label: 'Surgery' }
            ].map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedTeamCategory(cat.id)}
                className={`min-h-[40px] px-5 py-2 rounded-full text-xs font-bold cursor-pointer transition-all duration-200 border inline-flex items-center justify-center whitespace-nowrap ${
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
                    className="group relative rounded-3xl overflow-hidden h-[390px] bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-500/30 transition-all duration-300 flex flex-col"
                  >
                    {/* Image Container with full sharpness, no overlays, no masks */}
                    <div className="relative w-full h-48 overflow-hidden bg-slate-50">
                      <Image 
                        src={img.url}
                        alt={img.desc}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-100"
                        unoptimized
                        quality={100}
                        referrerPolicy="no-referrer"
                      />
                      {/* Role badge */}
                      <div className="absolute top-4 left-4 z-10">
                        <span className="bg-blue-600 text-white text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
                          {img.role}
                        </span>
                      </div>
                    </div>

                    {/* Image details */}
                    <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                      <div>
                        <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest block mb-1">
                          {img.category} Unit
                        </span>
                        <h4 className="text-base font-bold text-slate-900 font-outfit leading-snug group-hover:text-blue-600 transition-colors">
                          {img.title}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed font-sans mt-2">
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
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 justify-center pt-4">
            <button 
              type="button"
              onClick={() => setIsAppointmentModalOpen(true)}
              className="w-full sm:w-auto min-h-[48px] bg-white text-blue-700 px-8 py-3.5 rounded-full font-extrabold hover:bg-slate-100 shadow-xl transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-5 h-5 text-blue-600 shrink-0" />
              <span>Book Consultation Online</span>
            </button>
            <button 
              type="button"
              onClick={() => setIsEmergencyModalOpen(true)}
              className="w-full sm:w-auto min-h-[48px] bg-rose-500 hover:bg-rose-600 text-white px-8 py-3.5 rounded-full font-bold transition inline-flex items-center justify-center gap-2 border border-rose-400/30 whitespace-nowrap cursor-pointer"
            >
              <PhoneCall className="w-5 h-5 shrink-0" />
              <span>Emergency Support Hotline</span>
            </button>
          </div>
        </div>
      </section>

      {/* CONTACT INFO / LOCATION & GOOGLE MAPS SECTION */}
      <section id="hospital-address" className="px-6 py-16 bg-white border-b scroll-mt-20">
        <div id="contact" className="max-w-7xl mx-auto space-y-10">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200/60 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>Hospital Location &amp; Directions</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-slate-900 font-outfit tracking-tight">
                Visit Raahat Hospital &amp; Research Centre
              </h2>
              <p className="text-sm md:text-base text-slate-600 mt-1 font-sans">
                Centrally located on Dhing Road, Nagaon with 24×7 emergency access and ambulance parking.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <a 
                href={HOSPITAL_MAPS_DIRECT_URL} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full font-bold text-xs md:text-sm shadow-md shadow-blue-100 hover:shadow-lg transition-all inline-flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <Navigation className="w-4 h-4 text-white shrink-0 group-hover:rotate-45 transition-transform" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="min-h-[44px] bg-slate-100 hover:bg-slate-200 text-slate-800 px-5 py-2.5 rounded-full font-bold text-xs md:text-sm transition-all inline-flex items-center justify-center gap-2 border border-slate-200 cursor-pointer whitespace-nowrap"
                title="Copy complete address to clipboard"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700 font-bold">Address Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Location Details & Interactive Direct Map Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Quick Contact & Address Information Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* Address Card */}
              <div className="bg-slate-50/70 p-6 rounded-3xl border border-slate-200/80 flex flex-col justify-between hover:border-blue-300 hover:bg-blue-50/20 transition-all duration-300 group">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-slate-900 text-base">Official Hospital Address</h5>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">Plus Code: 9JCJ+29C</p>
                    <p className="text-sm text-slate-700 font-medium leading-relaxed mt-2">
                      9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200/80">
                  <a 
                    href={HOSPITAL_MAPS_DIRECT_URL} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1.5"
                  >
                    <span>Direct Google Maps Location</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* 24x7 Emergency Card */}
              <div className="bg-rose-50/40 p-6 rounded-3xl border border-rose-100 flex flex-col justify-between hover:border-rose-300 hover:bg-rose-50/70 transition-all duration-300 group">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <PhoneCall className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="inline-block bg-rose-100 text-rose-700 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider mb-1">
                      Priority Lines
                    </div>
                    <h5 className="font-extrabold text-slate-900 text-base">24×7 Emergency Support</h5>
                    <div className="space-y-1 mt-2">
                      <a 
                        href="tel:+917002430726" 
                        className="text-base sm:text-lg font-black text-rose-600 hover:text-rose-700 block font-mono tracking-tight"
                      >
                        +91 70024 30726
                      </a>
                      <a 
                        href="tel:+919365400219" 
                        className="text-base sm:text-lg font-black text-rose-600 hover:text-rose-700 block font-mono tracking-tight"
                      >
                        +91 93654 00219
                      </a>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Direct lines to Emergency, Trauma &amp; Mobile Ambulance Unit.
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-rose-200/60 flex items-center justify-between gap-2">
                  <a 
                    href="tel:+917002430726" 
                    className="text-xs text-rose-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Line 1</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                  <a 
                    href="tel:+919365400219" 
                    className="text-xs text-rose-600 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Line 2</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Reception & Help Desk Card */}
              <div className="bg-emerald-50/40 p-6 rounded-3xl border border-emerald-100 flex flex-col justify-between hover:border-emerald-300 hover:bg-emerald-50/70 transition-all duration-300 group">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="inline-block bg-emerald-100 text-emerald-800 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider mb-1">
                      Inquiries
                    </div>
                    <h5 className="font-extrabold text-slate-900 text-base">Reception &amp; OPD Desk</h5>
                    <a 
                      href="tel:+918638338913" 
                      className="text-lg font-black text-emerald-700 hover:text-emerald-800 block mt-2 font-mono tracking-tight"
                    >
                      +91 86383 38913
                    </a>
                    <p className="text-xs text-slate-500 mt-1">
                      Doctor OPD schedules, appointment confirmations &amp; test reports.
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-emerald-200/60">
                  <a 
                    href="tel:+918638338913" 
                    className="text-xs text-emerald-700 font-bold hover:underline inline-flex items-center gap-1.5"
                  >
                    <span>Call Reception Desk</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Operating Hours Card */}
              <div className="bg-amber-50/40 p-6 rounded-3xl border border-amber-100 flex flex-col justify-between hover:border-amber-300 hover:bg-amber-50/70 transition-all duration-300 group">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Clock3 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="inline-block bg-amber-100 text-amber-800 font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider mb-1">
                      Timings
                    </div>
                    <h5 className="font-extrabold text-slate-900 text-base">Clinical Hours</h5>
                    <div className="mt-2 space-y-1 text-xs text-slate-700">
                      <p><strong className="font-semibold text-slate-900">OPD Clinics:</strong> 10:00 AM — 8:00 PM</p>
                      <p><strong className="font-semibold text-slate-900">Emergency &amp; ICU:</strong> Open 24 Hours</p>
                      <p><strong className="font-semibold text-slate-900">Pharmacy &amp; Lab:</strong> 24×7 Available</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-amber-200/60">
                  <button 
                    onClick={() => setIsAppointmentModalOpen(true)}
                    className="text-xs text-amber-800 font-bold hover:underline inline-flex items-center gap-1.5 text-left"
                  >
                    <span>Book OPD Appointment</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Direct Google Maps Live Card */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative h-full min-h-[340px] rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100 group flex flex-col justify-between">
                
                {/* Background Map Visual */}
                <div className="absolute inset-0 z-0">
                  <iframe 
                    title="Raahat Hospital Google Map Location"
                    src="https://maps.google.com/maps?q=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002&t=&z=16&ie=UTF8&iwloc=&output=embed" 
                    className="w-full h-full border-0 pointer-events-auto"
                    loading="lazy"
                    aria-label="Google Maps Location of Raahat Hospital"
                  />
                </div>

                {/* Top Badge Overlay */}
                <div className="relative z-10 p-4 pointer-events-none">
                  <div className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-md border border-slate-200/80 text-xs font-bold text-slate-800">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Raahat Hospital Live Map</span>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="relative z-10 p-5 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-transparent">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-bold text-teal-300 uppercase tracking-wider font-sans">Nagaon, Assam</p>
                      <h4 className="text-white font-extrabold text-lg leading-tight font-outfit">
                        Raahat Hospital &amp; Research Centre
                      </h4>
                      <p className="text-xs text-slate-200 line-clamp-1 mt-0.5">
                        Dhing Rd, Haibargaon, Shillongoni, Nagaon
                      </p>
                    </div>

                    <a 
                      href={HOSPITAL_MAPS_DIRECT_URL} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-2xl text-xs md:text-sm transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Start GPS Navigation</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

              </div>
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
            <div className="pt-2">
              <a 
                href={HOSPITAL_MAPS_DIRECT_URL} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-teal-400 hover:text-teal-300 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">Explore</h5>
            <ul className="space-y-2 text-sm">
              <li><a href="#home" className="hover:text-white transition">Home</a></li>
              <li><a href="#about" className="hover:text-white transition">About Us</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Departments</a></li>
              <li><a href="#doctors" className="hover:text-white transition">Doctors</a></li>
              <li><a href="#hospital-address" className="hover:text-white transition">Address &amp; Location</a></li>
              <li><a href="#team-gallery" className="hover:text-white transition">Team Gallery</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Services</a></li>
              <li><button onClick={() => setIsAppointmentModalOpen(true)} className="hover:text-white text-left transition cursor-pointer">Book Appointment</button></li>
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
              <li><a href="#specialties" className="hover:text-white transition">Dermatology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Urology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Ophthalmology</a></li>
              <li><a href="#specialties" className="hover:text-white transition">Pathology</a></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h5 className="font-bold text-white mb-4 uppercase tracking-wider text-xs">Contact &amp; Location</h5>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Hospital Address:</p>
                <a 
                  href={HOSPITAL_MAPS_DIRECT_URL} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-slate-200 font-semibold hover:text-teal-300 transition block mt-0.5 leading-snug"
                >
                  9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002
                </a>
              </div>
              <div>
                <p className="text-xs text-rose-400 font-bold uppercase tracking-wider">24×7 Emergency:</p>
                <div className="space-y-0.5 mt-0.5">
                  <a href="tel:+917002430726" className="text-slate-200 font-semibold hover:text-white transition block font-mono">+91 70024 30726</a>
                  <a href="tel:+919365400219" className="text-slate-200 font-semibold hover:text-white transition block font-mono">+91 93654 00219</a>
                </div>
              </div>
              <div>
                <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Reception / Help Desk:</p>
                <a href="tel:+918638338913" className="text-slate-200 font-semibold hover:text-white transition">+91 86383 38913</a>
              </div>
              <p className="text-slate-300 font-semibold">raahathosp2022@gmail.com</p>
              <p className="text-slate-400 text-xs">24 x 7 Emergency • OPD: 10:00 AM – 8:00 PM</p>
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
          <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
            <button type="button" onClick={() => setActivePolicy('privacy')} className="hover:text-slate-300 transition cursor-pointer">Privacy Policy</button>
            <button type="button" onClick={() => setActivePolicy('terms')} className="hover:text-slate-300 transition cursor-pointer">Terms &amp; Conditions</button>
            <button type="button" onClick={() => setActivePolicy('refund')} className="hover:text-slate-300 transition cursor-pointer">Refund &amp; Cancellation</button>
          </div>
        </div>
      </footer>

      {/* APPOINTMENT BOOKING MODAL */}
      <AnimatePresence>
        {isAppointmentModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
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
                className="relative z-50 inline-block w-full max-w-lg p-5 sm:p-8 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                
                {/* Close Button */}
                <button 
                  type="button"
                  aria-label="Close booking dialog"
                  onClick={() => {
                    setIsAppointmentModalOpen(false);
                    handleResetForm();
                  }}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                {!formSubmitted ? (
                  <div>
                    <div className="mb-6 pr-12 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xl font-extrabold text-slate-900 font-outfit">Book Appointment</h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black whitespace-nowrap">
                              Booking Fee: ₹{formData.consultationFee}
                            </span>
                          </div>
                          <p className="text-xs text-blue-600 font-semibold mt-0.5">OPD Appointment Booking</p>
                        </div>
                      </div>
                      <a 
                        href="https://www.google.com/maps/search/?api=1&query=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 text-xs font-bold transition shrink-0 whitespace-nowrap"
                        title="View Hospital Address and Directions on Google Maps"
                      >
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>Address</span>
                      </a>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      {bookingDiseaseSearch && (
                        <div className="px-3 py-2 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-blue-800">Condition: {bookingDiseaseSearch}</span>
                          <button
                            type="button"
                            onClick={() => setBookingDiseaseSearch('')}
                            className="text-blue-500 hover:text-blue-700 font-bold cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                      {formData.doctor && formData.doctor !== 'Any Specialist' && formData.date && (() => {
                        const slotLimit = getDoctorSlotLimit(formData.doctor);
                        const booked = getBookedSlotCount(formData.doctor, formData.date);
                        const isFull = booked >= slotLimit;
                        const remaining = Math.max(0, slotLimit - booked);
                        return (
                          <div className={`p-3 rounded-2xl border text-xs font-semibold transition-all ${
                            isFull
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`}>
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5 font-bold">
                                <Clock className={`w-4 h-4 ${isFull ? 'text-rose-600' : 'text-emerald-600'}`} />
                                {formData.doctor} Slot Status:
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full font-black text-[11px] ${
                                isFull
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-emerald-600 text-white'
                              }`}>
                                {booked} / {slotLimit} Booked
                              </span>
                            </div>
                            {isFull ? (
                              <p className="text-[11px] text-rose-700 mt-1 font-bold">
                                ⚠️ This doctor is fully booked for {formData.date} ({slotLimit}/{slotLimit} slots reached). Please pick another date or specialist.
                              </p>
                            ) : (
                              <p className="text-[11px] text-emerald-700 mt-1">
                                ✓ {remaining} available slot{remaining === 1 ? '' : 's'} remaining for {formData.date} (Daily cap: {slotLimit} slots).
                              </p>
                            )}
                          </div>
                        );
                      })()}

                      {/* 1. YOUR FULL NAME */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Your Full Name</label>
                        <input 
                          type="text" 
                          name="name"
                          required
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter patient's full name" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>

                      {/* 2. AGE & GENDER */}
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Age</label>
                          <input 
                            type="number" 
                            name="age"
                            required
                            min="1"
                            max="120"
                            value={formData.age}
                            onChange={handleInputChange}
                            placeholder="e.g. 28" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Gender</label>
                          <select 
                            name="gender"
                            required
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* 3. ADDRESS & DISTRICT */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Address</label>
                          <input 
                            type="text" 
                            name="address"
                            required
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Village / Town / Area" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">District</label>
                          <input 
                            type="text" 
                            name="district"
                            required
                            value={formData.district}
                            onChange={handleInputChange}
                            placeholder="e.g. Nagaon" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                      </div>

                      {/* 4. MOBILE NO */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mobile No</label>
                        <input 
                          type="tel" 
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="10-digit mobile number" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>

                      {/* 5. SERVICES – GENERAL CONSULTATION, FOLLOW UP */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Services</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {['General Consultation', 'Follow Up'].map((serviceOption) => {
                            const isSelected = formData.service === serviceOption;
                            return (
                              <button
                                key={serviceOption}
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, service: serviceOption }))}
                                className={`min-h-[46px] py-3 px-3 rounded-xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                                  isSelected
                                    ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-xs'
                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                                }`}
                              >
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                                <span>{serviceOption}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 6. CHOOSE DOCTOR */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Choose Doctor</label>
                          {formData.specialty && (
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, specialty: '', doctor: '' }))}
                              className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                            >
                              Show All Doctors
                            </button>
                          )}
                        </div>
                        <select 
                          name="doctor"
                          required
                          value={formData.doctor}
                          onChange={handleInputChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        >
                          <option value="">-- Choose Doctor --</option>
                          {displayDoctors
                            .filter(d => {
                              if (!formData.specialty) return true;
                              const normForm = normalizeSpecialty(formData.specialty);
                              const normDoc = normalizeSpecialty(d.specialty);
                              if (normDoc === normForm) return true;
                              if (normForm === 'urology' && d.specialty?.toLowerCase().includes('urolog')) return true;
                              if (normForm === 'neurology' && d.specialty?.toLowerCase().includes('neuro') && !d.specialty?.toLowerCase().includes('psychiatry')) return true;
                              return false;
                            })
                            .map((doc, idx) => (
                              <option key={doc.id || idx} value={doc.name}>
                                {doc.name} — {doc.timings.replace(/^OPD:\s*/i, '')}
                              </option>
                            ))
                          }
                          <option value="Any Specialist">Any On-Duty Consultant</option>
                        </select>
                        {formData.doctor && formData.doctor !== 'Any Specialist' && (() => {
                          const selectedDocObj = displayDoctors.find(d => d.name === formData.doctor);
                          if (!selectedDocObj) return null;
                          return (
                            <div className="mt-2 px-3 py-2 bg-blue-50/70 border border-blue-100 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-slate-700">{selectedDocObj.specialty}</span>
                              <span className="font-extrabold text-blue-700 flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                {selectedDocObj.timings}
                              </span>
                            </div>
                          );
                        })()}
                      </div>

                      {/* APPOINTMENT DATE & BOOKING CUTOFF NOTICE */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Appointment Date</label>
                        <input 
                          type="date" 
                          name="date"
                          required
                          min={getMinBookingDate()}
                          value={formData.date}
                          onChange={handleInputChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </div>

                      <div className={`p-3 rounded-xl border flex items-start gap-2 text-xs transition ${
                        isTodayPast10AM() 
                          ? 'bg-amber-50 border-amber-200 text-amber-900' 
                          : 'bg-blue-50/80 border-blue-150 text-blue-900'
                      }`}>
                        <Clock className={`w-4 h-4 shrink-0 mt-0.5 ${isTodayPast10AM() ? 'text-amber-600' : 'text-blue-600'}`} />
                        <div>
                          <p className="font-bold">
                            {isTodayPast10AM() ? '⚠️ Same-Day OPD Bookings Closed for Today' : '⏰ Booking Cutoff Notice'}
                          </p>
                          <p className="mt-0.5 opacity-90">
                            {isTodayPast10AM() 
                              ? 'Same-day online OPD bookings close at 10:00 AM. Online bookings are now open for tomorrow onwards.' 
                              : 'Online bookings for today are open until 10:00 AM. After 10:00 AM, bookings will apply to tomorrow onwards.'
                            }
                          </p>
                        </div>
                      </div>

                      {/* CONSULTATION FEE & OFFICIAL BANK PAYMENT SELECTION */}
                      <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4 text-blue-600" />
                            OPD Consultation Fee & Payment Method
                          </span>
                          <span className="text-sm font-black text-blue-700 font-outfit">
                            ₹{formData.consultationFee}.00
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {/* Option A: Official Bank Gateway / UPI */}
                          <div 
                            onClick={() => setFormData(prev => ({ ...prev, paymentPreference: 'online' }))}
                            className={`p-3 rounded-2xl border-2 transition cursor-pointer text-left relative ${
                              formData.paymentPreference === 'online'
                                ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                                <span>🏛️</span> Bank API / UPI (Online)
                              </span>
                              {formData.paymentPreference === 'online' && (
                                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 leading-tight">
                              Instant payment via SBI, HDFC, ICICI, UPI (GPay/PhonePe), or Cards.
                            </p>
                            <span className="inline-block mt-2 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                              Fast Priority Token
                            </span>
                          </div>

                          {/* Option B: Pay at Hospital Registration Counter */}
                          <div 
                            onClick={() => setFormData(prev => ({ ...prev, paymentPreference: 'counter' }))}
                            className={`p-3 rounded-2xl border-2 transition cursor-pointer text-left relative ${
                              formData.paymentPreference === 'counter'
                                ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                                <span>🏥</span> Pay at Hospital Counter
                              </span>
                              {formData.paymentPreference === 'counter' && (
                                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 leading-tight">
                              Pay ₹{formData.consultationFee} at the OPD registration desk via Cash/Card on arrival.
                            </p>
                            <span className="inline-block mt-2 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md">
                              Pay on Arrival
                            </span>
                          </div>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        disabled={submitting}
                        className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-4 rounded-xl text-sm transition shadow-md shadow-blue-100 mt-5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
                            <span>Securing Appointment Slot...</span>
                          </>
                        ) : formData.paymentPreference === 'online' ? (
                          <>
                            <span>Proceed to Official Bank Payment (₹{formData.consultationFee})</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </>
                        ) : (
                          <>
                            <span>Confirm Appointment (Pay at Counter)</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </>
                        )}
                      </button>

                      {/* Hospital Address Quick Bar in Appointment Section */}
                      <div className="pt-2">
                        <a 
                          href="https://www.google.com/maps/search/?api=1&query=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-3.5 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-700 transition flex items-center justify-between group"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="truncate">Raahat Hospital: Dhing Rd, Nagaon, Assam</span>
                          </span>
                          <span className="text-[11px] font-bold text-blue-600 group-hover:underline flex items-center shrink-0 ml-1">
                            Address & Directions <ChevronRight className="w-3 h-3 ml-0.5" />
                          </span>
                        </a>
                      </div>
                    </form>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4 space-y-4"
                  >
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-50 shadow-sm">
                      <Check className="w-8 h-8 font-black" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 font-outfit">Appointment Confirmed!</h3>
                      <p className="text-xs text-slate-500 mt-1">Your consultation token has been generated successfully.</p>
                    </div>

                    {/* Receipt Details Card */}
                    <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl text-left space-y-2.5 text-sm max-w-md mx-auto font-sans shadow-xs">
                      {/* Payment Status Header */}
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Status</span>
                        {confirmedAppointmentData?.paymentStatus === 'Paid' || confirmedAppointmentData?.bankVerifiedPreview ? (
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-lg flex items-center gap-1 border border-emerald-200">
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-700" />
                            PAID (₹{confirmedAppointmentData?.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})
                          </span>
                        ) : confirmedAppointmentData?.paymentStatus === 'Pending Verification' ? (
                          <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-lg border border-blue-200">
                            Bank Verification Pending (₹{confirmedAppointmentData?.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-lg border border-amber-200">
                            Pay at Hospital Desk (₹{confirmedAppointmentData?.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})
                          </span>
                        )}
                      </div>

                      {confirmedAppointmentData?.transactionId && (confirmedAppointmentData.paymentStatus === 'Paid' || confirmedAppointmentData?.bankVerifiedPreview || confirmedAppointmentData.paymentStatus === 'Pending Verification') && (
                        <div className="p-2 bg-emerald-50/70 border border-emerald-150 rounded-xl text-[11px] text-emerald-900 font-mono flex items-center justify-between">
                          <span className="font-sans font-semibold text-emerald-700">Order / Bank Ref:</span>
                          <span className="font-bold">{confirmedAppointmentData.transactionId}</span>
                        </div>
                      )}

                      <div className="space-y-1 text-xs text-slate-700 pt-1">
                        <p><span className="text-slate-400 font-bold uppercase">TOKEN / REF:</span> <strong className="font-mono text-slate-900">#{confirmedAppointmentData?.id || 'RHT-OPD'}</strong></p>
                        <p><span className="text-slate-400 font-bold uppercase">PATIENT:</span> <strong>{formData.name}</strong> {formData.age ? `(${formData.age} Yrs, ${formData.gender})` : ''}</p>
                        <p><span className="text-slate-400 font-bold uppercase">ADDRESS:</span> <strong>{confirmedAppointmentData?.address || [formData.address, formData.district].filter(Boolean).join(', ')}</strong></p>
                        <p><span className="text-slate-400 font-bold uppercase">MOBILE NO:</span> <strong>{formData.phone}</strong></p>
                        <p><span className="text-slate-400 font-bold uppercase">SERVICE:</span> {formData.service || 'General Consultation'}</p>
                        <p><span className="text-slate-400 font-bold uppercase">DOCTOR:</span> {formData.doctor || 'Any Specialist'}</p>
                        <p><span className="text-slate-400 font-bold uppercase">DATE & TIMING:</span> <strong className="text-blue-700">{formData.date} ({confirmedAppointmentData?.timeSlot || formData.timeSlot})</strong></p>
                      </div>

                      {/* Hospital Address Info on appointment confirmation */}
                      <div className="pt-2.5 border-t border-slate-200/80">
                        <p className="text-[11px] font-bold text-slate-700 mb-0.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" /> Hospital Address:
                        </p>
                        <p className="text-xs text-slate-600">
                          9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni, Nagaon, Assam 782002
                        </p>
                      </div>
                    </div>

                    {/* WHATSAPP OFFICIAL CONFIRMATION DISPATCH SECTION */}
                    <div className="max-w-md mx-auto space-y-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => openPatientWhatsApp(confirmedAppointmentData || { ...formData, id: 'RHT-OPD' })}
                        className="w-full min-h-[48px] py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black text-sm rounded-2xl transition shadow-lg shadow-emerald-200/50 flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5 fill-white shrink-0" />
                        <span>Send Confirmation to Patient WhatsApp</span>
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => openHospitalDeskWhatsApp(confirmedAppointmentData || { ...formData, id: 'RHT-OPD' })}
                          className="min-h-[42px] py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Share2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>Notify Hospital Desk</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const text = generateWhatsAppReceiptText(confirmedAppointmentData || { ...formData, id: 'RHT-OPD' });
                            navigator.clipboard.writeText(text);
                            setCopiedWhatsApp(true);
                            setTimeout(() => setCopiedWhatsApp(false), 3000);
                          }}
                          className="min-h-[42px] py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          {copiedWhatsApp ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                          <span>{copiedWhatsApp ? 'Receipt Copied!' : 'Copy WhatsApp Receipt'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="max-w-md mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-3">
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[44px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-full transition inline-flex items-center justify-center gap-1.5 border border-slate-200 whitespace-nowrap"
                      >
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>View Address</span>
                      </a>
                      <button 
                        type="button"
                        onClick={() => {
                          setIsAppointmentModalOpen(false);
                          handleResetForm();
                        }}
                        className="flex-1 min-h-[44px] bg-blue-600 text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-blue-700 transition inline-flex items-center justify-center shadow-md cursor-pointer whitespace-nowrap"
                      >
                        Done, Close Panel
                      </button>
                    </div>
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
                className="relative z-50 inline-block w-full max-w-md p-5 sm:p-8 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white border border-red-100 shadow-2xl rounded-3xl"
              >
                
                {/* Close Button */}
                <button 
                  type="button"
                  aria-label="Close emergency dialog"
                  onClick={() => setIsEmergencyModalOpen(false)}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-6">
                  <div className="flex items-center gap-3 pr-10">
                    <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center shrink-0">
                      <PhoneCall className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-rose-600 font-outfit">24×7 Trauma Helpline</h3>
                      <p className="text-xs text-slate-500">Immediate clinical response & ambulance dispatch</p>
                    </div>
                  </div>

                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-3">
                    <p className="text-xs text-rose-700 font-semibold leading-relaxed">
                      If you are facing a severe health event, cardiac pain, breathing crisis, or an accident trauma, please contact our on-duty emergency team instantly:
                    </p>
                    <div className="space-y-2.5">
                      <a 
                        href="tel:+917002430726" 
                        className="w-full min-h-[46px] bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-center py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm transition shadow whitespace-nowrap"
                      >
                        <PhoneCall className="w-4 h-4 text-white shrink-0" />
                        <span>Emergency Helpline 1: +91 70024 30726</span>
                      </a>
                      <a 
                        href="tel:+919365400219" 
                        className="w-full min-h-[46px] bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-center py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm transition shadow whitespace-nowrap"
                      >
                        <PhoneCall className="w-4 h-4 text-white shrink-0" />
                        <span>Emergency Helpline 2: +91 93654 00219</span>
                      </a>
                      <a 
                        href="tel:+918638338913" 
                        className="w-full min-h-[44px] bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-center py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs transition whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Reception / Help Desk: +91 86383 38913</span>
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
                      type="button"
                      onClick={() => setIsEmergencyModalOpen(false)}
                      className="min-h-[42px] bg-slate-100 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-full hover:bg-slate-200 transition cursor-pointer whitespace-nowrap"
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
                className="relative z-50 inline-block w-full max-w-lg p-5 sm:p-8 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                
                {/* Close Button */}
                <button 
                  type="button"
                  aria-label="Close doctor profile"
                  onClick={() => setSelectedDoctor(null)}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                    <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-3xl overflow-hidden border-4 border-slate-50 shadow-md bg-slate-50 flex-shrink-0">
                      <DoctorAvatarImage 
                        src={selectedDoctor.avatar || (selectedDoctor as any).image || ''} 
                        alt={selectedDoctor.name} 
                        className="object-cover object-center" 
                      />
                    </div>
                    <div className="pt-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5 ${
                          selectedDoctor.availableToday !== false
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {selectedDoctor.availableToday !== false ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>Today&apos;s OPD · Available Today</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3 shrink-0" />
                            <span>Not Available Today</span>
                          </>
                        )}
                      </span>
                      <h3 className="text-2xl font-black text-slate-900 font-outfit">{selectedDoctor.name}</h3>
                      <p className="text-blue-600 text-xs font-bold tracking-widest uppercase mt-0.5">{selectedDoctor.specialty}</p>
                      <p className="text-slate-500 text-xs mt-1">{selectedDoctor.details}</p>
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
                        <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-1">Daily OPD Capacity</h5>
                        <p className="text-xs text-blue-700 leading-tight font-semibold">{getDoctorSlotLimit(selectedDoctor)} Slots Maximum</p>
                      </div>
                    </div>

                    {(() => {
                      const docConditions = getDiseasesForSpecialty(selectedDoctor.specialty);
                      if (docConditions.length === 0) return null;
                      return (
                        <div className="pt-3 border-t border-slate-100">
                          <h5 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-2">
                            Conditions &amp; Diseases Treated ({docConditions.length})
                          </h5>
                          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                            {docConditions.map((cond) => (
                              <span
                                key={cond.name}
                                className="text-[11px] font-semibold bg-blue-50 text-blue-800 px-2.5 py-1 rounded-lg border border-blue-100"
                              >
                                {cond.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row gap-3">
                    <button 
                      type="button"
                      onClick={() => setSelectedDoctor(null)}
                      className="flex-1 min-h-[46px] bg-slate-100 text-slate-700 font-bold py-3 px-4 rounded-xl hover:bg-slate-200 transition text-sm inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                    >
                      Dismiss Bio
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        const docName = selectedDoctor.name;
                        const docSpec = selectedDoctor.specialty;
                        setSelectedDoctor(null);
                        setTimeout(() => {
                          setFormData(prev => ({ ...prev, specialty: docSpec, doctor: docName }));
                          setIsAppointmentModalOpen(true);
                        }, 200);
                      }}
                      className="flex-1 min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-4 rounded-xl transition text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-blue-100 whitespace-nowrap cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>Book Appointment</span>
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
            <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 pt-4 pb-20 text-center sm:block sm:p-0">
              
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
                className="relative z-50 inline-block w-full max-w-5xl p-4 sm:p-8 my-4 sm:my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-2xl rounded-3xl border border-slate-100"
              >
                {/* Close Button */}
                <button 
                  type="button"
                  aria-label="Close admin panel"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <AdminPanel />

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* OFFICIAL SBIEPAY HOSTED PAYMENT MODAL */}
      <BankPaymentModal
        isOpen={isBankPaymentModalOpen}
        onClose={() => setIsBankPaymentModalOpen(false)}
        onPayAtCounter={handlePayAtCounterFromModal}
        onBeforeRedirect={savePendingSbiePayDraft}
        patientName={formData.name}
        phone={formData.phone}
        doctorName={formData.doctor || 'Any Specialist'}
        specialty={formData.specialty || 'General Consultation'}
        service={formData.service || 'General Consultation'}
        date={formData.date}
        timeSlot={formData.timeSlot}
        feeAmount={formData.consultationFee || HOSPITAL_CONFIG.payment.consultationFeeDefault}
      />

      {/* POLICIES & PAYMENT DISCLOSURES MODAL */}
      <PolicyModal
        activePolicy={activePolicy}
        onChangeTab={setActivePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
