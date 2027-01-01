import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, updateDoc } from 'firebase/firestore';
import { 
  getDirectImageUrl, 
  getStoredDoctors, 
  saveStoredDoctors, 
  deleteStoredDoctor, 
  resetStoredDoctors,
  getDoctorSlotLimit
} from '../lib/doctors';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  Lock, Mail, LogOut, PlusCircle, Image as ImageIcon, FileText, CheckCircle2, 
  AlertCircle, Loader2, Upload, X, FileImage, Link, Trash2, Calendar, Check, 
  XCircle, Clock, User, Phone, CheckCircle, Briefcase, Stethoscope, Search, RotateCcw,
  MessageCircle, Download, Printer, CreditCard
} from 'lucide-react';
import { openPatientWhatsApp } from '../lib/whatsapp';
import { safeStorage } from '../lib/safeStorage';
import { escapeCsvCell, isSafeImageUrl } from '../lib/security';
import { HOSPITAL_CONFIG } from '../config/hospital';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'appointments' | 'gallery' | 'notices' | 'doctors'>('appointments');
  const [notice, setNotice] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticePriority, setNoticePriority] = useState('General');
  const [imageUrl, setImageUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [addingNotice, setAddingNotice] = useState(false);
  const [addingImage, setAddingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Custom confirmation modal state to avoid iframe window.confirm blockages
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // Target gallery choice: hospital vs team
  const [targetGallery, setTargetGallery] = useState<'hospital' | 'team' | 'staff'>('hospital');
  const [teamRole, setTeamRole] = useState('');
  const [teamCategory, setTeamCategory] = useState('Clinical');

  // Interactive gallery image upload states
  const [imageTitle, setImageTitle] = useState('');
  const [imageDesc, setImageDesc] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');

  // Existing content management states
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [existingTeamImages, setExistingTeamImages] = useState<any[]>([]);
  const [existingStaffImages, setExistingStaffImages] = useState<any[]>([]);
  const [existingNotices, setExistingNotices] = useState<any[]>([]);
  const [existingAppointments, setExistingAppointments] = useState<any[]>([]);

  // Doctor management states
  const [existingDoctors, setExistingDoctors] = useState<any[]>([]);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [doctorSpecialty, setDoctorSpecialty] = useState('');
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [doctorDetails, setDoctorDetails] = useState('');
  const [doctorAvatar, setDoctorAvatar] = useState('');
  const [doctorBio, setDoctorBio] = useState('');
  const [doctorEducation, setDoctorEducation] = useState('');
  const [doctorExperience, setDoctorExperience] = useState('');
  const [doctorReviews, setDoctorReviews] = useState('99% Patient Satisfaction');
  const [doctorTimings, setDoctorTimings] = useState('Monday to Saturday');
  const [doctorMaxSlots, setDoctorMaxSlots] = useState<number | string>(20);
  const [doctorAvailableToday, setDoctorAvailableToday] = useState<boolean>(true);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [doctorFileLoading, setDoctorFileLoading] = useState(false);
  const [doctorImageMode, setDoctorImageMode] = useState<'url' | 'file'>('url');

  // Individual loading state for confirming/cancelling appointments
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Appointment filtering and search states
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState<'All' | 'Pending' | 'Confirmed' | 'Cancelled'>('All');
  const [apptPaymentFilter, setApptPaymentFilter] = useState<'All' | 'Paid' | 'Counter'>('All');

  // Export Appointments to CSV (formula-injection safe + Blob download)
  const handleExportAppointmentsCSV = () => {
    if (existingAppointments.length === 0) {
      setErrorMessage('No appointments available to export.');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    const headers = [
      'Token ID', 'Patient Name', 'Age', 'Gender', 'Phone', 'Email', 'Location',
      'Department', 'Doctor', 'Date', 'Slot', 'Status', 'Payment Status',
      'Payment Method', 'Transaction ID', 'Amount', 'Submitted At'
    ];
    const rows = existingAppointments.map(a => [
      a.id || '',
      a.name || '',
      a.age || '',
      a.gender || '',
      a.phone || '',
      a.email || '',
      a.address || '',
      a.specialty || '',
      a.doctor || '',
      a.date || '',
      a.timeSlot || '',
      a.status || 'Pending',
      a.paymentStatus || 'Pending',
      a.paymentMethod || 'Counter',
      a.transactionId || '',
      a.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault,
      a.createdAt || ''
    ].map(escapeCsvCell).join(','));

    const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', objectUrl);
    link.setAttribute('download', `raahat_appointments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    setSuccessMessage('Appointment registry exported to CSV successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Print Token Slip using safe DOM APIs (no document.write HTML injection)
  const handlePrintTokenSlip = (appt: any) => {
    const printWindow = window.open('', '_blank', 'noopener,noreferrer');
    if (!printWindow) return;
    printWindow.opener = null;

    const docRef = printWindow.document;
    docRef.title = `OPD Token #${String(appt.id || 'RHT')} - ${HOSPITAL_CONFIG.name}`;
    docRef.body.replaceChildren();

    const style = docRef.createElement('style');
    style.textContent = `
      body { font-family: system-ui, -apple-system, sans-serif; padding: 24px; color: #1e293b; max-width: 500px; margin: 0 auto; }
      .header { text-align: center; border-bottom: 2px solid #0b4da2; padding-bottom: 12px; margin-bottom: 16px; }
      .header h1 { margin: 0; color: #0b4da2; font-size: 20px; font-weight: 800; text-transform: uppercase; }
      .header p { margin: 4px 0 0; color: #64748b; font-size: 11px; }
      .token-box { background: #f8fafc; border: 1.5px dashed #cbd5e1; border-radius: 12px; padding: 12px; margin-bottom: 16px; text-align: center; }
      .token-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; }
      .token-id { font-size: 24px; font-weight: 900; color: #0b4da2; font-family: monospace; margin: 4px 0; }
      .table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .table td { padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
      .table td.label { color: #64748b; font-weight: 600; width: 40%; }
      .table td.val { font-weight: 700; color: #0f172a; }
      .status { display: inline-block; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 800; text-transform: uppercase; }
      .paid { background: #dcfce7; color: #15803d; }
      .counter { background: #fef3c7; color: #b45309; }
      .footer { text-align: center; margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; }
      @media print { body { padding: 0; } }
    `;
    docRef.head.appendChild(style);

    const header = docRef.createElement('div');
    header.className = 'header';
    const h1 = docRef.createElement('h1');
    h1.textContent = HOSPITAL_CONFIG.name;
    const hp = docRef.createElement('p');
    hp.textContent = `${HOSPITAL_CONFIG.address.line1}, ${HOSPITAL_CONFIG.address.city}, ${HOSPITAL_CONFIG.address.state} ${HOSPITAL_CONFIG.address.pinCode} | Helpline: ${HOSPITAL_CONFIG.contacts.emergencyDisplay}`;
    header.append(h1, hp);

    const fee = appt.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault;
    const isPaid = appt.paymentStatus === 'Paid';
    const tokenBox = docRef.createElement('div');
    tokenBox.className = 'token-box';
    const tLabel = docRef.createElement('div');
    tLabel.className = 'token-label';
    tLabel.textContent = 'OPD Consultation Token';
    const tId = docRef.createElement('div');
    tId.className = 'token-id';
    tId.textContent = `#${String(appt.id || 'RHT-OPD')}`;
    const badge = docRef.createElement('span');
    badge.className = `status ${isPaid ? 'paid' : 'counter'}`;
    badge.textContent = isPaid
      ? `PAID (₹${fee})`
      : appt.paymentStatus === 'Pending Verification'
      ? `PENDING VERIFICATION (₹${fee})`
      : `PAY AT COUNTER (₹${fee})`;
    tokenBox.append(tLabel, tId, badge);

    const table = docRef.createElement('table');
    table.className = 'table';
    const addRow = (label: string, value: string) => {
      const tr = docRef.createElement('tr');
      const tdL = docRef.createElement('td');
      tdL.className = 'label';
      tdL.textContent = label;
      const tdV = docRef.createElement('td');
      tdV.className = 'val';
      tdV.textContent = value;
      tr.append(tdL, tdV);
      table.appendChild(tr);
    };

    const ageGender = appt.age ? ` (${appt.age} Yrs${appt.gender ? ', ' + appt.gender : ''})` : '';
    addRow('Patient Name:', `${String(appt.name || '')}${ageGender}`);
    addRow('Phone:', String(appt.phone || ''));
    if (appt.address) addRow('Location:', String(appt.address));
    addRow('Consultant:', String(appt.doctor || 'Any Specialist'));
    addRow('Department:', String(appt.specialty || ''));
    addRow('Date:', String(appt.date || ''));
    addRow('Slot:', String(appt.timeSlot || ''));
    if (appt.transactionId) addRow('Order / Bank Ref:', String(appt.transactionId));

    const footer = docRef.createElement('div');
    footer.className = 'footer';
    const f1 = docRef.createElement('p');
    f1.textContent = 'Please report to the OPD Desk 15 minutes before your time slot.';
    const f2 = docRef.createElement('p');
    f2.textContent = `${HOSPITAL_CONFIG.shortName} • 24×7 Emergency Trauma & Critical Care`;
    footer.append(f1, f2);

    docRef.body.append(header, tokenBox, table, footer);
    setTimeout(() => printWindow.print(), 150);
  };

  // Client-side high-quality image compressor helper
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1600; // Crisp 1600px Ultra-HD bounding box

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            let quality = 0.92;
            let compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            // Safely optimize quality if base64 exceeds 750KB to keep within Firestore (1MB) and localStorage quotas
            while (compressedBase64.length > 750 * 1024 && quality > 0.5) {
              quality -= 0.08;
              compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            }
            resolve(compressedBase64);
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => reject(new Error('Failed to load image file. Please use a valid image format (JPEG, PNG, WebP).'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Unsupported file format. Please drop a valid image file.');
        return;
      }
      try {
        setLoading(true);
        const compressed = await compressImage(file);
        setSelectedFile(compressed);
        setErrorMessage('');
      } catch (err: any) {
        setErrorMessage(err.message || 'Error processing image file.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Unsupported file format. Please select a valid image file.');
        return;
      }
      try {
        setLoading(true);
        const compressed = await compressImage(file);
        setSelectedFile(compressed);
        setErrorMessage('');
      } catch (err: any) {
        setErrorMessage(err.message || 'Error processing image file.');
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
    });

    const getLocalImages = () => safeStorage.getJSON<any[]>('raahat_local_images', []);
    const getLocalTeamImages = () => safeStorage.getJSON<any[]>('raahat_local_team_images', []);
    const getLocalNotices = () => safeStorage.getJSON<any[]>('raahat_local_notices', []);
    const getLocalAppointments = () => safeStorage.getJSON<any[]>('raahat_local_appointments', []);

    // Listen to Firestore images
    const qImages = query(collection(db, 'images'), orderBy('createdAt', 'desc'));
    const unsubscribeImages = onSnapshot(qImages, (snapshot) => {
      const fetchedImages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalImages();
      const combined = [...fetchedImages, ...local].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setExistingImages(combined);
    }, (error) => {
      console.warn("Firestore images subscription failed. Using local images.", error);
      setExistingImages(getLocalImages());
    });

    // Listen to Firestore team images
    const qTeamImages = query(collection(db, 'team_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeTeamImages = onSnapshot(qTeamImages, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalTeamImages();
      const combined = [...fetched, ...local].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setExistingTeamImages(combined);
    }, (error) => {
      console.warn("Firestore team gallery subscription failed. Using local team images.", error);
      setExistingTeamImages(getLocalTeamImages());
    });

    // Listen to Firestore staff images
    const qStaffImages = query(collection(db, 'staff_gallery'), orderBy('createdAt', 'desc'));
    const unsubscribeStaff = onSnapshot(qStaffImages, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExistingStaffImages(fetched);
    }, (error) => {
      console.warn("Firestore staff gallery subscription failed.", error);
    });

    // Listen to Firestore notices
    const qNotices = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribeNotices = onSnapshot(qNotices, (snapshot) => {
      const fetchedNotices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalNotices();
      const combined = [...fetchedNotices, ...local].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setExistingNotices(combined);
    }, (error) => {
      console.warn("Firestore notices subscription failed. Using local notices.", error);
      setExistingNotices(getLocalNotices());
    });

    // Listen to Firestore doctors and merge with stored doctors (appointments are subscribed separately only after staff login)
    setExistingDoctors(getStoredDoctors());
    const qDoctors = query(collection(db, 'doctors'), orderBy('createdAt', 'asc'));
    const unsubscribeDoctors = onSnapshot(qDoctors, (snapshot) => {
      const fetchedDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getStoredDoctors();
      if (fetchedDocs.length > 0) {
        const fetchedNames = new Set(fetchedDocs.map((d: any) => d.name?.trim().toLowerCase()));
        const merged = [
          ...fetchedDocs,
          ...local.filter((ld: any) => !fetchedNames.has(ld.name?.trim().toLowerCase()))
        ];
        setExistingDoctors(merged);
      } else {
        setExistingDoctors(local);
      }
    }, (error) => {
      console.warn("Firestore doctors subscription failed in AdminPanel. Using local fallback.", error);
      setExistingDoctors(getStoredDoctors());
    });

    // Sync state on local updates (dispatched from admin forms or other triggers)
    const handleLocalUpdate = () => {
      setExistingImages(getLocalImages());
      setExistingTeamImages(getLocalTeamImages());
      setExistingNotices(getLocalNotices());
      setExistingAppointments(getLocalAppointments());
      setExistingDoctors(getStoredDoctors());
    };
    window.addEventListener('raahat_images_updated', handleLocalUpdate);
    window.addEventListener('raahat_team_images_updated', handleLocalUpdate);
    window.addEventListener('raahat_notices_updated', handleLocalUpdate);
    window.addEventListener('raahat_appointments_updated', handleLocalUpdate);
    window.addEventListener('raahat_doctors_updated', handleLocalUpdate);

    return () => {
      unsubscribeAuth();
      unsubscribeImages();
      unsubscribeTeamImages();
      unsubscribeStaff();
      unsubscribeNotices();
      unsubscribeDoctors();
      window.removeEventListener('raahat_images_updated', handleLocalUpdate);
      window.removeEventListener('raahat_team_images_updated', handleLocalUpdate);
      window.removeEventListener('raahat_notices_updated', handleLocalUpdate);
      window.removeEventListener('raahat_appointments_updated', handleLocalUpdate);
      window.removeEventListener('raahat_doctors_updated', handleLocalUpdate);
    };
  }, []);

  // Only read private patient appointments when a staff admin is signed in
  useEffect(() => {
    if (!user) {
      setExistingAppointments([]);
      return;
    }
    const getLocalAppointments = () => safeStorage.getJSON<any[]>('raahat_local_appointments', []);
    const qAppointments = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
    const unsubscribeAppointments = onSnapshot(qAppointments, (snapshot) => {
      const fetchedAppts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const local = getLocalAppointments();
      const combined = [...fetchedAppts, ...local].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setExistingAppointments(combined);
    }, (error) => {
      console.warn('Firestore appointments subscription denied or unavailable.', error);
      setExistingAppointments(getLocalAppointments());
    });
    return () => unsubscribeAppointments();
  }, [user]);

  const handleDoctorAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Unsupported file format. Please select a valid image file.');
        return;
      }
      try {
        setDoctorFileLoading(true);
        setErrorMessage('');
        const compressed = await compressImage(file);
        setDoctorAvatar(compressed);
        setSuccessMessage('Doctor image loaded & compressed successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err: any) {
        setErrorMessage(err.message || 'Error loading doctor image.');
      } finally {
        setDoctorFileLoading(false);
      }
    }
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName || !doctorSpecialty || !doctorDetails) {
      setErrorMessage('Please fill in at least Doctor Name, Specialty, and Qualification/Details.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');
      const finalSpecialty = (doctorSpecialty === '__custom__' ? customSpecialty : doctorSpecialty).trim();
      if (!doctorName.trim() || !finalSpecialty || !doctorDetails.trim()) {
        setErrorMessage('Please fill in Doctor Name, Department / Specialty, and Qualifications / Details.');
        setLoading(false);
        return;
      }

      const finalSlots = Number(doctorMaxSlots) > 0 
        ? Number(doctorMaxSlots) 
        : (doctorName.toLowerCase().includes('ariful haque') ? 10 : 20);

      const docData = {
        name: doctorName.trim(),
        specialty: finalSpecialty,
        details: doctorDetails.trim(),
        avatar: doctorAvatar ? getDirectImageUrl(doctorAvatar) : '/default-doctor-avatar.jpg',
        bio: doctorBio.trim(),
        education: doctorEducation.trim(),
        experience: doctorExperience.trim(),
        reviews: doctorReviews.trim() || '99% Patient Satisfaction',
        timings: doctorTimings.trim() || 'Monday to Saturday',
        maxSlots: finalSlots,
        availableToday: doctorAvailableToday,
        createdAt: new Date().toISOString()
      };

      if (editingDoctorId) {
        // Update in localStorage
        const currentStored = getStoredDoctors();
        const updated = currentStored.map((d: any) => {
          const matchId = d.id === editingDoctorId;
          const matchName = d.name?.trim().toLowerCase() === doctorName.trim().toLowerCase();
          if (matchId || matchName) {
            return {
              ...d,
              ...docData,
              id: d.id || editingDoctorId
            };
          }
          return d;
        });
        saveStoredDoctors(updated);

        // Update in Firestore if not purely local id
        if (!editingDoctorId.startsWith('local-')) {
          try {
            await updateDoc(doc(db, 'doctors', editingDoctorId), docData);
          } catch (fireErr) {
            console.warn("Firestore update error, stored in local cache:", fireErr);
          }
        }
        setSuccessMessage('Doctor profile and OPD timings updated successfully!');
      } else {
        // Add new doctor
        const newLocalId = `local-${doctorName.trim().replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`;
        const newDoctor = {
          id: newLocalId,
          ...docData
        };

        // Try adding to Firestore
        try {
          const fireDocRef = await addDoc(collection(db, 'doctors'), docData);
          newDoctor.id = fireDocRef.id;
        } catch (fireErr) {
          console.warn("Firestore addDoc failed, saved to local cache:", fireErr);
        }

        // Save to local storage and remove from deleted list if present
        const currentStored = getStoredDoctors();
        const parsed = safeStorage.getJSON<string[]>('raahat_deleted_doctors', []);
        if (parsed.length > 0) {
          const norm = doctorName.trim().toLowerCase();
          const filteredDeleted = parsed.filter((item: string) => item.toLowerCase() !== norm);
          safeStorage.setJSON('raahat_deleted_doctors', filteredDeleted);
        }
        saveStoredDoctors([...currentStored, newDoctor]);
        setSuccessMessage('New doctor profile added to the active hospital roster!');
      }

      setDoctorName('');
      setDoctorSpecialty('');
      setCustomSpecialty('');
      setDoctorDetails('');
      setDoctorAvatar('');
      setDoctorBio('');
      setDoctorEducation('');
      setDoctorExperience('');
      setDoctorReviews('99% Patient Satisfaction');
      setDoctorTimings('Monday to Saturday');
      setDoctorMaxSlots(20);
      setDoctorAvailableToday(true);
      setEditingDoctorId(null);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving doctor info.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditDoctor = (docItem: any) => {
    setEditingDoctorId(docItem.id || `local-${docItem.name}`);
    setDoctorName(docItem.name || '');
    
    // Check if specialty is in standard list or custom
    const standardSpecialties = [
      "🏥 Medicine",
      "🦴 Orthopaedics",
      "🦴 Orthopedics",
      "✂️ General & Endo-Lap Surgery",
      "✂️ General & Endo-Laparoscopic Surgery",
      "👶 Pediatrics & Neonatology",
      "🤰 Gynaecology & Obstetrics",
      "🤰 Gynocology & Obstretics",
      "💧 Urology",
      "🔪 General Surgery",
      "✂️ General Surgery",
      "🧠 Neurology",
      "🧠 Neuropsychiatry",
      "🧠💬 Neuropsychiatry",
      "👁️ Ophthalmology",
      "👁️ Ophthamology",
      "👂 ENT",
      "🔬 Pathology",
      "🩺 Dermatology",
      "🦷 Dentistry & Maxillofacial",
      "❤️ Cardiology",
      "🫁 Pulmonology & Chest Medicine",
      "🩸 Hematology & Oncology",
      "🚑 Emergency & Critical Care"
    ];

    if (standardSpecialties.includes(docItem.specialty)) {
      setDoctorSpecialty(docItem.specialty);
      setCustomSpecialty('');
    } else {
      setDoctorSpecialty('__custom__');
      setCustomSpecialty(docItem.specialty || '');
    }

    setDoctorDetails(docItem.details || '');
    setDoctorAvatar(docItem.avatar || '');
    setDoctorBio(docItem.bio || '');
    setDoctorEducation(docItem.education || '');
    setDoctorExperience(docItem.experience || '');
    setDoctorReviews(docItem.reviews || '99% Patient Satisfaction');
    setDoctorTimings(docItem.timings || 'Monday to Saturday');
    setDoctorMaxSlots(docItem.maxSlots || getDoctorSlotLimit(docItem));
    setDoctorAvailableToday(docItem.availableToday !== false);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleToggleDoctorAvailability = async (docItem: any) => {
    const nextAvailability = docItem.availableToday === false;
    try {
      const currentStored = getStoredDoctors();
      const updated = currentStored.map((d: any) => {
        const matchId = d.id === docItem.id;
        const matchName = d.name?.trim().toLowerCase() === docItem.name?.trim().toLowerCase();
        if (matchId || matchName) {
          return { ...d, availableToday: nextAvailability };
        }
        return d;
      });
      saveStoredDoctors(updated);

      if (docItem.id && !docItem.id.startsWith('local-')) {
        try {
          await updateDoc(doc(db, 'doctors', docItem.id), { availableToday: nextAvailability });
        } catch (fireErr) {
          console.warn('Firestore availability update error, saved locally:', fireErr);
        }
      }

      setExistingDoctors((prev) =>
        prev.map((d) =>
          d.id === docItem.id || d.name === docItem.name
            ? { ...d, availableToday: nextAvailability }
            : d
        )
      );
      setSuccessMessage(
        `${docItem.name} marked as ${nextAvailability ? 'Available Today' : 'Not Available Today'}.`
      );
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update doctor availability.');
    }
  };

  const handleDeleteDoctor = (docItem: any) => {
    const doctorId = docItem.id || `local-${docItem.name}`;
    const doctorDisplayName = docItem.name || 'this consultant';

    setConfirmModal({
      isOpen: true,
      title: 'Remove Doctor Profile',
      message: `Are you sure you want to remove ${doctorDisplayName} from the hospital roster?`,
      onConfirm: async () => {
        try {
          setLoading(true);
          setErrorMessage('');

          deleteStoredDoctor(doctorId);
          if (docItem.name) {
            deleteStoredDoctor(docItem.name);
          }

          if (docItem.id && !docItem.id.startsWith('local-')) {
            try {
              await deleteDoc(doc(db, 'doctors', docItem.id));
            } catch (fireErr) {
              console.warn("Firestore delete failed:", fireErr);
            }
          }

          setExistingDoctors(prev => prev.filter(d => d.id !== docItem.id && d.name !== docItem.name));
          setSuccessMessage(`${doctorDisplayName} has been removed from the roster.`);
          setTimeout(() => setSuccessMessage(''), 4000);
        } catch (err: any) {
          setErrorMessage(err.message || 'Error removing doctor profile.');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const handleResetDoctors = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset Doctors to Hospital Defaults',
      message: 'Are you sure you want to reset all doctor profiles to the official hospital defaults? This will restore all standard consultants and clear custom overrides.',
      onConfirm: async () => {
        try {
          setLoading(true);
          resetStoredDoctors();
          setExistingDoctors(getStoredDoctors());
          setSuccessMessage('Doctor roster has been restored to default hospital listings!');
          setTimeout(() => setSuccessMessage(''), 4000);
        } catch (err: any) {
          setErrorMessage('Failed to reset doctors.');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const handleCancelDoctorEdit = () => {
    setEditingDoctorId(null);
    setDoctorName('');
    setDoctorSpecialty('');
    setCustomSpecialty('');
    setDoctorDetails('');
    setDoctorAvatar('');
    setDoctorBio('');
    setDoctorEducation('');
    setDoctorExperience('');
    setDoctorReviews('99% Patient Satisfaction');
    setDoctorTimings('Monday to Saturday');
    setDoctorMaxSlots(20);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setErrorMessage('');

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setSuccessMessage('Successfully logged in!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      if (e.code === 'auth/operation-not-allowed' || e.message?.includes('operation-not-allowed')) {
        setErrorMessage('Email/Password sign-in is not enabled yet in Firebase Authentication. Enable it in Firebase Console → Authentication → Sign-in method and add your staff account.');
      } else if (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
        setErrorMessage('Invalid email or password. Please verify your staff credentials.');
      } else {
        setErrorMessage(e.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notice) return;
    setAddingNotice(true);
    setErrorMessage('');
    const finalTitle = noticeTitle.trim() || 'Raahat Notice';
    try {
      await addDoc(collection(db, 'notices'), {
        title: finalTitle,
        content: notice.trim(),
        priority: noticePriority,
        createdAt: new Date().toISOString()
      });
      setNotice('');
      setNoticeTitle('');
      setNoticePriority('General');
      setSuccessMessage('Notice successfully added to public feed!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      console.warn('Failed to add notice to Firestore, saving to Local Storage fallback...', e);
      try {
        const localNotices = safeStorage.getJSON<any[]>('raahat_local_notices', []);
        const newNotice = {
          id: 'local-' + Date.now(),
          title: finalTitle,
          content: notice.trim(),
          priority: noticePriority,
          createdAt: new Date().toISOString()
        };
        localNotices.unshift(newNotice);
        safeStorage.setJSON('raahat_local_notices', localNotices);
        
        window.dispatchEvent(new Event('raahat_notices_updated'));
        
        setNotice('');
        setNoticeTitle('');
        setNoticePriority('General');
        setSuccessMessage('Notice successfully added (stored locally for preview)!');
        setTimeout(() => setSuccessMessage(''), 4000);
      } catch (err) {
        setErrorMessage('Failed to add notice. Please try again.');
      }
    } finally {
      setAddingNotice(false);
    }
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = '';

    if (uploadMode === 'file') {
      if (!selectedFile) {
        setErrorMessage('Please select or drag an image file first.');
        return;
      }
      finalUrl = selectedFile;
    } else {
      const trimmed = imageUrl.trim();
      if (!trimmed || !isSafeImageUrl(trimmed)) {
        setErrorMessage('Please enter a valid http(s) or relative image URL.');
        return;
      }
      finalUrl = trimmed;
    }

    setAddingImage(true);
    setErrorMessage('');

    const titleValue = imageTitle.trim() || (targetGallery === 'hospital' ? 'Raahat Care Facility' : 'Team Excellence');
    const descValue = imageDesc.trim() || (targetGallery === 'hospital' ? 'Uploaded hospital gallery view' : 'Raahat medical experts in action');

    const collectionName = targetGallery === 'hospital' ? 'images' : targetGallery === 'team' ? 'team_gallery' : 'staff_gallery';
    const fallbackKey = targetGallery === 'hospital' ? 'raahat_local_images' : targetGallery === 'team' ? 'raahat_local_team_images' : 'raahat_local_staff_images';
    const dispatchEventName = targetGallery === 'hospital' ? 'raahat_images_updated' : targetGallery === 'team' ? 'raahat_team_images_updated' : 'raahat_staff_images_updated';

    const payload: any = {
      url: finalUrl,
      title: titleValue,
      desc: descValue,
      createdAt: new Date().toISOString()
    };

    if (targetGallery === 'team' || targetGallery === 'staff') {
      payload.role = teamRole.trim() || 'Medical Board & Staff';
      payload.category = teamCategory;
    }

    try {
      await addDoc(collection(db, collectionName), payload);
      
      setImageUrl('');
      setImageTitle('');
      setImageDesc('');
      setTeamRole('');
      setSelectedFile(null);
      
      window.dispatchEvent(new Event(dispatchEventName));
      
      setSuccessMessage(`Image successfully uploaded and added to public ${targetGallery === 'hospital' ? 'Hospital' : 'Team'} gallery!`);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      console.warn(`Failed to add image to Firestore ${collectionName}, saving to Local Storage fallback...`, e);
      try {
        const localItems = safeStorage.getJSON<any[]>(fallbackKey, []);
        const newImage = {
          id: 'local-' + Date.now(),
          ...payload
        };
        localItems.unshift(newImage);
        safeStorage.setJSON(fallbackKey, localItems);
        
        window.dispatchEvent(new Event(dispatchEventName));
        
        setImageUrl('');
        setImageTitle('');
        setImageDesc('');
        setTeamRole('');
        setSelectedFile(null);
        setSuccessMessage(`Image uploaded successfully (stored locally for instant preview in ${targetGallery === 'hospital' ? 'Hospital' : 'Team'} Gallery)!`);
        setTimeout(() => setSuccessMessage(''), 4000);
      } catch (err) {
        setErrorMessage('Failed to add image. Please try again.');
      }
    } finally {
      setAddingImage(false);
    }
  };

  const handleDeleteImage = (id: string, type: 'hospital' | 'team' | 'staff') => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Gallery Image',
      message: 'Are you sure you want to delete this image from the gallery? This action is permanent and cannot be undone.',
      onConfirm: async () => {
        const collectionName = type === 'hospital' ? 'images' : type === 'team' ? 'team_gallery' : 'staff_gallery';
        const fallbackKey = type === 'hospital' ? 'raahat_local_images' : type === 'team' ? 'raahat_local_team_images' : 'raahat_local_staff_images';
        const dispatchEventName = type === 'hospital' ? 'raahat_images_updated' : type === 'team' ? 'raahat_team_images_updated' : 'raahat_staff_images_updated';

        try {
          if (id.startsWith('local-')) {
            const local = safeStorage.getJSON<any[]>(fallbackKey, []);
            const updated = local.filter((img: any) => img.id !== id);
            safeStorage.setJSON(fallbackKey, updated);
            window.dispatchEvent(new Event(dispatchEventName));
            setSuccessMessage('Image removed successfully.');
            setTimeout(() => setSuccessMessage(''), 3000);
          } else {
            await deleteDoc(doc(db, collectionName, id));
            setSuccessMessage('Image successfully deleted from gallery!');
            setTimeout(() => setSuccessMessage(''), 3000);
          }
        } catch (err: any) {
          setErrorMessage('Failed to delete image: ' + err.message);
          setTimeout(() => setErrorMessage(''), 4000);
        }
      }
    });
  };

  const handleDeleteNotice = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Bulletin Notice',
      message: 'Are you sure you want to remove this announcement from the bulletin board?',
      onConfirm: async () => {
        try {
          if (id.startsWith('local-')) {
            const local = safeStorage.getJSON<any[]>('raahat_local_notices', []);
            const updated = local.filter((item: any) => item.id !== id);
            safeStorage.setJSON('raahat_local_notices', updated);
            window.dispatchEvent(new Event('raahat_notices_updated'));
            setSuccessMessage('Notice removed successfully.');
            setTimeout(() => setSuccessMessage(''), 3000);
          } else {
            await deleteDoc(doc(db, 'notices', id));
            setSuccessMessage('Notice successfully deleted!');
            setTimeout(() => setSuccessMessage(''), 3000);
          }
        } catch (err: any) {
          setErrorMessage('Failed to delete notice: ' + err.message);
          setTimeout(() => setErrorMessage(''), 4000);
        }
      }
    });
  };

  const handleDeleteAppointment = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Remove Appointment Record',
      message: 'Are you sure you want to delete this appointment from the registry?',
      onConfirm: async () => {
        try {
          if (id.startsWith('local-')) {
            const local = safeStorage.getJSON<any[]>('raahat_local_appointments', []);
            const updated = local.filter((item: any) => item.id !== id);
            safeStorage.setJSON('raahat_local_appointments', updated);
            window.dispatchEvent(new Event('raahat_appointments_updated'));
            setSuccessMessage('Appointment removed from registry.');
          } else {
            await deleteDoc(doc(db, 'appointments', id));
            setSuccessMessage('Appointment deleted from database!');
          }
          setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err: any) {
          setErrorMessage('Failed to delete appointment: ' + err.message);
          setTimeout(() => setErrorMessage(''), 4000);
        }
      }
    });
  };

  // Appointment status confirmation and dispatching notification email
  const handleAppointmentStatus = async (appointment: any, newStatus: 'Confirmed' | 'Cancelled') => {
    setActionLoadingId(appointment.id);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // 1. Update in database or local storage
      if (appointment.id.startsWith('local-')) {
        const local = safeStorage.getJSON<any[]>('raahat_local_appointments', []);
        const updated = local.map((item: any) => {
          if (item.id === appointment.id) {
            return { ...item, status: newStatus };
          }
          return item;
        });
        safeStorage.setJSON('raahat_local_appointments', updated);
        window.dispatchEvent(new Event('raahat_appointments_updated'));
      } else {
        const docRef = doc(db, 'appointments', appointment.id);
        await updateDoc(docRef, { status: newStatus });
      }

      // 2. Dispatch optional notification email if /api/send-email endpoint is configured
      const recipientEmail = appointment.email ? appointment.email.trim() : null;
      if (recipientEmail) {
        try {
          const response = await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: recipientEmail,
              subject: `Raahat Hospital - Appointment ${newStatus === 'Confirmed' ? 'Confirmed' : 'Cancelled'}`,
              patientName: appointment.name,
              age: appointment.age,
              gender: appointment.gender,
              doctorName: appointment.doctor || 'Any Specialist',
              date: appointment.date,
              timeSlot: appointment.timeSlot,
              specialty: appointment.specialty,
              status: newStatus
            })
          });
          const contentType = response.headers.get('content-type') || '';
          if (response.ok && contentType.includes('application/json')) {
            const resJson = await response.json();
            if (resJson.success) {
              setSuccessMessage(`Appointment marked as ${newStatus}! Email notification sent to ${recipientEmail}.`);
            } else {
              setSuccessMessage(`Appointment marked as ${newStatus}. Use WhatsApp to notify the patient.`);
            }
          } else {
            setSuccessMessage(`Appointment marked as ${newStatus}. Use WhatsApp to notify the patient.`);
          }
        } catch {
          setSuccessMessage(`Appointment marked as ${newStatus}. Use WhatsApp to notify the patient.`);
        }
      } else {
        setSuccessMessage(`Appointment marked as ${newStatus}!`);
      }

      setTimeout(() => setSuccessMessage(''), 6000);
    } catch (err: any) {
      console.error('Failed to update appointment status:', err);
      setErrorMessage(`Failed to update status: ${err.message || err}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Mark payment as received at hospital counter
  const handleMarkPaymentReceived = async (appointment: any) => {
    setActionLoadingId(appointment.id);
    setErrorMessage('');
    const txnId = `CTR-${Date.now().toString().slice(-7)}`;
    try {
      const updatedData = {
        paymentStatus: 'Paid',
        paymentMethod: 'Hospital Counter Cash/Card',
        transactionId: txnId,
        status: 'Confirmed'
      };

      if (appointment.id.startsWith('local-')) {
        const local = safeStorage.getJSON<any[]>('raahat_local_appointments', []);
        const updated = local.map((item: any) => {
          if (item.id === appointment.id) {
            return {
              ...item,
              ...updatedData
            };
          }
          return item;
        });
        safeStorage.setJSON('raahat_local_appointments', updated);
        window.dispatchEvent(new Event('raahat_appointments_updated'));
      } else {
        const docRef = doc(db, 'appointments', appointment.id);
        await updateDoc(docRef, updatedData);
      }
      setSuccessMessage(`Payment of ₹${appointment.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault} recorded & verified (Ref: ${txnId})! Click WhatsApp to notify patient.`);
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setErrorMessage(`Failed to record payment: ${err.message || err}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Verify an online SBIePay booking against the server-side Double Verification API
  const handleVerifySbiePay = async (appointment: any) => {
    const orderNo = String(appointment.transactionId || '').trim();
    if (!/^RHT[A-Z0-9]{6,27}$/i.test(orderNo)) {
      setErrorMessage('No valid SBIePay order reference (RHT...) found on this booking.');
      return;
    }
    setActionLoadingId(appointment.id);
    setErrorMessage('');
    try {
      const res = await fetch('/api/sbiepay/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantOrderNo: orderNo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data?.error || 'Could not reach SBIePay verification service.');
        return;
      }
      if (data?.verified === true) {
        const updatedData = {
          paymentStatus: 'Paid',
          transactionId: data.sbiOrderRefNo || orderNo,
          status: 'Confirmed',
        };
        if (appointment.id.startsWith('local-')) {
          const local = safeStorage.getJSON<any[]>('raahat_local_appointments', []);
          safeStorage.setJSON(
            'raahat_local_appointments',
            local.map((item: any) => (item.id === appointment.id ? { ...item, ...updatedData } : item))
          );
          window.dispatchEvent(new Event('raahat_appointments_updated'));
        } else {
          await updateDoc(doc(db, 'appointments', appointment.id), updatedData);
        }
        setSuccessMessage(`SBIePay payment verified & confirmed (Ref: ${updatedData.transactionId})!`);
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        setErrorMessage(`SBIePay status for ${orderNo}: ${data?.status || 'NOT VERIFIED'}. Do not confirm until settled.`);
      }
    } catch {
      setErrorMessage('Network error while checking SBIePay verification status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setExistingAppointments([]);
      setSuccessMessage('Logged out successfully.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      console.error('Logout error: ', e);
      setUser(null);
      setExistingAppointments([]);
    }
  };

  if (!user) {
    return (
      <div className="space-y-6 max-w-md mx-auto w-full">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-outfit">Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">Authorized clinical & administrative staff only</p>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 font-medium font-sans">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 font-sans">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Enter email address" 
                className="pl-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Security Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••" 
                className="pl-10 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-4 rounded-xl text-sm transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
        </form>
      </div>
    );
  }

  // Pending count for badge
  const pendingCount = existingAppointments.filter(app => app.status === 'Pending' || !app.status).length;

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 pr-12 sm:pr-14">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-outfit">Raahat Clinical Hub</h2>
          <p className="text-xs text-slate-500 mt-0.5">Logged in as {user.email}</p>
        </div>
        <button 
          type="button"
          onClick={handleLogout} 
          className="min-h-[38px] inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>

      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-700 font-medium font-sans">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 font-medium font-sans">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Dynamic Tab Navigation */}
      <div className="flex border-b border-slate-200 gap-1 font-sans w-full overflow-x-auto pb-0.5">
        <button
          onClick={() => { setActiveTab('appointments'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`px-4 py-2.5 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'appointments'
              ? 'border-blue-600 text-blue-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-blue-500" />
          <span>Manage Appointments</span>
          {pendingCount > 0 && (
            <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse ml-1">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveTab('gallery'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`px-4 py-2.5 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'gallery'
              ? 'border-emerald-600 text-emerald-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-emerald-500" />
          <span>Gallery Desk</span>
        </button>
        <button
          onClick={() => { setActiveTab('notices'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`px-4 py-2.5 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'notices'
              ? 'border-blue-600 text-blue-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Public Notices</span>
        </button>
        <button
          onClick={() => { setActiveTab('doctors'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`px-4 py-2.5 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeTab === 'doctors'
              ? 'border-indigo-600 text-indigo-600 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Stethoscope className="w-4 h-4 text-indigo-500" />
          <span>Manage Doctors</span>
        </button>
      </div>

      {/* Admin Content Area based on Selected Tab */}
      <div className="space-y-6 font-sans">

        {/* 1. APPOINTMENTS MANAGEMENT TAB */}
        {activeTab === 'appointments' && (() => {
          const totalBookings = existingAppointments.length;
          const pendingCount = existingAppointments.filter(a => (a.status || 'Pending') === 'Pending').length;
          const confirmedCount = existingAppointments.filter(a => a.status === 'Confirmed').length;
          const totalRevenue = existingAppointments
            .filter(a => a.paymentStatus === 'Paid')
            .reduce((sum, a) => sum + (Number(a.amount) || HOSPITAL_CONFIG.payment.consultationFeeDefault), 0);

          const filteredAppointments = existingAppointments.filter(appt => {
            // Search filter
            if (apptSearch.trim()) {
              const q = apptSearch.toLowerCase();
              const matchName = (appt.name || '').toLowerCase().includes(q);
              const matchPhone = (appt.phone || '').toLowerCase().includes(q);
              const matchDoc = (appt.doctor || '').toLowerCase().includes(q);
              const matchSpec = (appt.specialty || '').toLowerCase().includes(q);
              const matchId = (appt.id || '').toLowerCase().includes(q);
              const matchTxn = (appt.transactionId || '').toLowerCase().includes(q);
              if (!matchName && !matchPhone && !matchDoc && !matchSpec && !matchId && !matchTxn) return false;
            }
            // Status filter
            if (apptStatusFilter !== 'All') {
              if ((appt.status || 'Pending') !== apptStatusFilter) return false;
            }
            // Payment filter
            if (apptPaymentFilter !== 'All') {
              if (apptPaymentFilter === 'Paid' && appt.paymentStatus !== 'Paid') return false;
              if (apptPaymentFilter === 'Counter' && appt.paymentStatus === 'Paid') return false;
            }
            return true;
          });

          return (
            <div className="space-y-4">
              {/* Analytics Metric Highlights Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-blue-50/70 border border-blue-150 rounded-2xl">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Total Bookings</span>
                  <div className="text-xl font-black text-blue-950 font-outfit mt-0.5">{totalBookings}</div>
                </div>
                <div className="p-3 bg-emerald-50/70 border border-emerald-150 rounded-2xl">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Confirmed</span>
                  <div className="text-xl font-black text-emerald-950 font-outfit mt-0.5">{confirmedCount}</div>
                </div>
                <div className="p-3 bg-amber-50/70 border border-amber-150 rounded-2xl">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Review</span>
                  <div className="text-xl font-black text-amber-950 font-outfit mt-0.5">{pendingCount}</div>
                </div>
                <div className="p-3 bg-indigo-50/70 border border-indigo-150 rounded-2xl">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Bank Revenue</span>
                  <div className="text-xl font-black text-indigo-950 font-outfit mt-0.5">₹{totalRevenue}</div>
                </div>
              </div>

              {/* Search, Filter & Export Controls Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={apptSearch}
                    onChange={(e) => setApptSearch(e.target.value)}
                    placeholder="Search patient, phone, doctor, token..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                  {apptSearch && (
                    <button 
                      onClick={() => setApptSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Status & Payment Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200 text-xs">
                    {(['All', 'Pending', 'Confirmed', 'Cancelled'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setApptStatusFilter(tab)}
                        className={`min-h-[32px] px-3 py-1 text-[11px] font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                          apptStatusFilter === tab 
                            ? 'bg-white text-slate-900 shadow-xs' 
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Payment filter dropdown */}
                  <select
                    value={apptPaymentFilter}
                    onChange={(e: any) => setApptPaymentFilter(e.target.value)}
                    className="min-h-[34px] bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="All">All Payments</option>
                    <option value="Paid">💳 Paid Online</option>
                    <option value="Counter">🟡 Pay at Counter</option>
                  </select>

                  {/* Export CSV button */}
                  <button
                    type="button"
                    onClick={handleExportAppointmentsCSV}
                    className="min-h-[34px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                    title="Export appointments to CSV"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {/* Filtered Appointments List */}
              {filteredAppointments.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed rounded-3xl bg-slate-50/50 w-full">
                  <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 italic">
                    {existingAppointments.length === 0 
                      ? 'No appointments have been booked yet.' 
                      : 'No appointments match the current search or filters.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1 w-full">
                  {filteredAppointments.map((appt, idx) => {
                    const status = appt.status || 'Pending';
                    let statusColor = "bg-amber-50 text-amber-700 border border-amber-100";
                    if (status === 'Confirmed') statusColor = "bg-emerald-50 text-emerald-700 border border-emerald-100";
                    if (status === 'Cancelled') statusColor = "bg-rose-50 text-rose-600 border border-rose-100";

                    return (
                      <div 
                        key={appt.id || `appt-${idx}`} 
                        className={`p-4 rounded-2xl border transition shadow-xs ${
                          status === 'Pending' 
                            ? 'bg-amber-50/20 border-amber-200/60 hover:border-amber-300' 
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          {/* Appointment Metadata */}
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-black text-slate-900 font-outfit tracking-tight flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-blue-500" />
                                {appt.name}
                              </span>
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold border border-slate-200">
                                #{appt.id || 'RHT'}
                              </span>
                              {(appt.age || appt.gender) && (
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold text-[10px] rounded-md border border-slate-200">
                                  {appt.age ? `${appt.age} Yrs` : ''}{appt.age && appt.gender ? ' • ' : ''}{appt.gender || ''}
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${statusColor}`}>
                                {status}
                              </span>
                              {appt.paymentStatus === 'Paid' ? (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  💳 Paid ₹{appt.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault}
                                </span>
                              ) : appt.paymentStatus === 'Pending Verification' ? (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                                  Verify SBIePay (₹{appt.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                                  🟡 Pay at Counter (₹{appt.amount || HOSPITAL_CONFIG.payment.consultationFeeDefault})
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-medium">
                                {appt.createdAt ? new Date(appt.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-xs text-slate-600">
                              <p className="flex items-center gap-1.5 font-medium">
                                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Phone: <span className="font-bold text-slate-800">{appt.phone}</span></span>
                              </p>
                              {appt.email && (
                                <p className="flex items-center gap-1.5 font-medium truncate">
                                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate">Email: <span className="font-bold text-slate-800">{appt.email}</span></span>
                                </p>
                              )}
                              <p className="flex items-center gap-1.5 font-medium">
                                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Dept: <span className="font-bold text-slate-800">{appt.specialty}</span></span>
                              </p>
                              <p className="flex items-center gap-1.5 font-medium">
                                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Doctor: <span className="font-bold text-slate-800">{appt.doctor || 'Any Specialist'}</span></span>
                              </p>
                              <p className="flex items-center gap-1.5 font-medium">
                                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Date: <span className="font-bold text-slate-800">{appt.date}</span></span>
                              </p>
                              <p className="flex items-center gap-1.5 font-medium">
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Slot: <span className="font-bold text-slate-800">{appt.timeSlot}</span></span>
                              </p>
                              {appt.transactionId && (
                                <p className="flex items-center gap-1.5 font-medium text-[11px] text-emerald-800 font-mono sm:col-span-2">
                                  <span>Bank UTR: <strong>{appt.transactionId}</strong></span>
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Action Controllers */}
                          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0 self-stretch lg:self-center">
                            {/* WhatsApp Confirmation */}
                            <button
                              type="button"
                              onClick={() => openPatientWhatsApp(appt)}
                              className="min-h-[36px] inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer shadow-xs whitespace-nowrap"
                              title="Send Appointment Confirmation via WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5 fill-white shrink-0" />
                              <span>WhatsApp</span>
                            </button>

                            {/* Print Token Slip */}
                            <button
                              type="button"
                              onClick={() => handlePrintTokenSlip(appt)}
                              className="min-h-[36px] inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap"
                              title="Print OPD Consultation Token Slip"
                            >
                              <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              <span>Print</span>
                            </button>

                            {/* Verify online SBIePay booking against bank server */}
                            {appt.paymentStatus === 'Pending Verification' && appt.transactionId && (
                              <button
                                type="button"
                                disabled={actionLoadingId === appt.id}
                                onClick={() => handleVerifySbiePay(appt)}
                                className="min-h-[36px] inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap"
                                title="Double-verify order status directly with SBIePay"
                              >
                                <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>Verify SBIePay</span>
                              </button>
                            )}

                            {/* Mark Paid Action for Counter or Pending Payments */}
                            {appt.paymentStatus !== 'Paid' && (
                              <button
                                type="button"
                                disabled={actionLoadingId === appt.id}
                                onClick={() => handleMarkPaymentReceived(appt)}
                                className="min-h-[36px] inline-flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap"
                                title="Mark consultation fee received at hospital counter"
                              >
                                <CreditCard className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Mark Paid</span>
                              </button>
                            )}

                            {/* Status actions */}
                            {status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={actionLoadingId === appt.id}
                                  onClick={() => handleAppointmentStatus(appt, 'Confirmed')}
                                  className="min-h-[36px] inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer shadow-sm whitespace-nowrap"
                                >
                                  {actionLoadingId === appt.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  <span>Confirm</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Cancel appointment"
                                  disabled={actionLoadingId === appt.id}
                                  onClick={() => handleAppointmentStatus(appt, 'Cancelled')}
                                  className="w-9 h-9 inline-flex items-center justify-center bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 disabled:opacity-50 font-bold rounded-xl text-xs transition cursor-pointer shrink-0"
                                  title="Cancel appointment"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            {/* Delete button */}
                            <button
                              type="button"
                              aria-label="Remove appointment from registry"
                              onClick={() => handleDeleteAppointment(appt.id)}
                              className="w-9 h-9 inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
                              title="Remove appointment from registry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* 2. GALLERY IMAGE UPLOADER & MANAGEMENT TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            
            {/* Add Gallery Image Form */}
            <form onSubmit={handleAddImage} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  <span>Publish New Gallery Image</span>
                </div>
                
                {/* Mode Selector Tabs */}
                <div className="flex bg-slate-200/60 p-0.5 rounded-lg text-xs font-bold self-start">
                  <button
                    type="button"
                    onClick={() => { setUploadMode('file'); setErrorMessage(''); }}
                    className={`px-3 py-1 rounded-md transition ${uploadMode === 'file' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    <span className="flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Upload File
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUploadMode('url'); setErrorMessage(''); }}
                    className={`px-3 py-1 rounded-md transition ${uploadMode === 'url' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    <span className="flex items-center gap-1">
                      <Link className="w-3 h-3" /> Paste URL
                    </span>
                  </button>
                </div>
              </div>

              {/* Gallery Target Selection */}
              <div className="bg-white p-3.5 border border-slate-200/80 rounded-xl space-y-2.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Destination Gallery</label>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-2 text-[10px] font-bold text-slate-700 cursor-pointer bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                    <input 
                      type="radio" 
                      name="galleryTarget" 
                      checked={targetGallery === 'hospital'} 
                      onChange={() => setTargetGallery('hospital')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>General Infrastructure</span>
                  </label>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-slate-700 cursor-pointer bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                    <input 
                      type="radio" 
                      name="galleryTarget" 
                      checked={targetGallery === 'team'} 
                      onChange={() => setTargetGallery('team')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Clinical Tech & Lab</span>
                  </label>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-slate-700 cursor-pointer bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                    <input 
                      type="radio" 
                      name="galleryTarget" 
                      checked={targetGallery === 'staff'} 
                      onChange={() => setTargetGallery('staff')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Professional Staff</span>
                  </label>
                </div>
              </div>

              {/* Dynamic Metadata Inputs based on choice */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Image Title</label>
                  <input
                    type="text"
                    value={imageTitle}
                    onChange={(e) => setImageTitle(e.target.value)}
                    placeholder={targetGallery === 'hospital' ? 'e.g., Advanced Diagnostic Suite' : 'e.g., Pediatric Ward Round'}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Description</label>
                  <input
                    type="text"
                    value={imageDesc}
                    onChange={(e) => setImageDesc(e.target.value)}
                    placeholder="e.g., Doctors collaborating for optimal diagnoses..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
                    required
                  />
                </div>

                {targetGallery === 'team' && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Staff / Team Role</label>
                      <input
                        type="text"
                        value={teamRole}
                        onChange={(e) => setTeamRole(e.target.value)}
                        placeholder="e.g., Pediatric Care Team, Surgical Staff"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Team Category</label>
                      <select
                        value={teamCategory}
                        onChange={(e) => setTeamCategory(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium text-slate-700"
                      >
                        <option value="Clinical">Clinical & Case Reviews</option>
                        <option value="Nursing">Nursing & Patient Ward</option>
                        <option value="Diagnostics">Diagnostics & Lab</option>
                        <option value="Emergency">Emergency Mobilization</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Drag & Drop File Upload Region */}
              {uploadMode === 'file' ? (
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition flex flex-col items-center justify-center min-h-[140px] cursor-pointer ${
                    dragActive 
                      ? 'border-emerald-500 bg-emerald-50/40' 
                      : selectedFile 
                        ? 'border-slate-200 bg-white' 
                        : 'border-slate-200 hover:border-emerald-500/50 hover:bg-slate-100/30'
                  }`}
                >
                  {selectedFile ? (
                    <div className="relative w-full flex flex-col items-center gap-2">
                      <div className="relative w-36 h-24 rounded-lg overflow-hidden border shadow-sm">
                        <img src={selectedFile} alt="Upload preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                          }}
                          className="absolute top-1 right-1 bg-rose-500 hover:bg-rose-600 text-white p-1 rounded-full shadow transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-slate-500 font-bold flex items-center gap-1">
                        <FileImage className="w-3.5 h-3.5 text-emerald-600" />
                        Ready to publish to {targetGallery === 'hospital' ? 'Hospital' : 'Team'} Gallery
                      </span>
                    </div>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">Drag & drop your image here</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">or click to browse local files (Max 5MB)</p>
                    </label>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-example.jpg"
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
                    />
                  </div>
                  {imageUrl && imageUrl.startsWith('http') && (
                    <div className="flex justify-center">
                      <div className="relative w-32 h-20 rounded-lg overflow-hidden border shadow-sm">
                        <img src={imageUrl} alt="URL Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as any).style.display = 'none'; }} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Action Submit Button */}
              <button 
                type="submit" 
                disabled={addingImage}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {addingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading and saving...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    Publish to {targetGallery === 'hospital' ? 'General' : targetGallery === 'team' ? 'Tech' : 'Staff'} Gallery
                  </>
                )}
              </button>
            </form>

            {/* Split view to manage Hospital and Team Gallery Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manage Hospital Images */}
              <div className="p-4 bg-emerald-50/30 rounded-2xl border border-emerald-100 space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-[11px] uppercase tracking-wider">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>General Infra ({existingImages.length})</span>
                </div>

                {existingImages.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic text-center py-2">Empty.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {existingImages.map((img, idx) => (
                      <div key={img.id || `hospital-img-${idx}`} className="group relative bg-white border rounded-lg overflow-hidden flex flex-col">
                        <div className="relative aspect-video w-full bg-slate-100">
                           <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            aria-label="Delete hospital image"
                            onClick={() => handleDeleteImage(img.id, 'hospital')}
                            className="absolute top-1.5 right-1.5 w-7 h-7 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-lg shadow cursor-pointer transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Manage Team Images */}
              <div className="p-4 bg-blue-50/30 rounded-2xl border border-blue-100 space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-[11px] uppercase tracking-wider">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Clinical Tech ({existingTeamImages.length})</span>
                </div>

                {existingTeamImages.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic text-center py-2">Empty.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {existingTeamImages.map((img, idx) => (
                      <div key={img.id || `team-img-${idx}`} className="group relative bg-white border rounded-lg overflow-hidden flex flex-col">
                        <div className="relative aspect-video w-full bg-slate-100">
                          <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            aria-label="Delete clinical tech image"
                            onClick={() => handleDeleteImage(img.id, 'team')}
                            className="absolute top-1.5 right-1.5 w-7 h-7 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-lg shadow cursor-pointer transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Manage Staff Images */}
              <div className="p-4 bg-indigo-50/30 rounded-2xl border border-indigo-100 space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-[11px] uppercase tracking-wider">
                  <User className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Staff Gallery ({existingStaffImages.length})</span>
                </div>

                {existingStaffImages.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic text-center py-2">Empty.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {existingStaffImages.map((img, idx) => (
                      <div key={img.id || `staff-img-${idx}`} className="group relative bg-white border rounded-lg overflow-hidden flex flex-col">
                        <div className="relative aspect-video w-full bg-slate-100">
                          <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            aria-label="Delete staff image"
                            onClick={() => handleDeleteImage(img.id, 'staff')}
                            className="absolute top-1.5 right-1.5 w-7 h-7 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white rounded-lg shadow cursor-pointer transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. PUBLIC NOTICE BOARD TAB */}
        {activeTab === 'notices' && (
          <div className="space-y-6">
            
            {/* Publish Notice Form */}
            <form onSubmit={handleAddNotice} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Publish Public Notice</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notice Title</label>
                  <input
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g. Cardiology OPD Update"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Priority Level</label>
                  <select
                    value={noticePriority}
                    onChange={(e) => setNoticePriority(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-bold text-slate-700"
                  >
                    <option value="General">General</option>
                    <option value="Important">Important</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notice Message Details</label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={notice}
                    onChange={(e) => setNotice(e.target.value)}
                    placeholder="e.g. Dr. Ariful Hoque is available till 6:00 PM today..."
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-medium"
                    required
                  />
                  <button 
                    type="submit" 
                    disabled={addingNotice}
                    className="min-h-[40px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs tracking-wider uppercase transition shadow inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {addingNotice ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <PlusCircle className="w-4 h-4 shrink-0" />}
                    <span>Publish</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Manage Notices List */}
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Active Notices published ({existingNotices.length})</span>
              </div>

              {existingNotices.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">No active notices published.</p>
              ) : (
                <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {existingNotices.map((n, idx) => {
                    let badgeColor = "bg-blue-50 text-blue-600 border border-blue-100";
                    if (n.priority === 'Emergency') badgeColor = "bg-rose-50 text-rose-600 border border-rose-100";
                    else if (n.priority === 'Important') badgeColor = "bg-amber-50 text-amber-700 border border-amber-100";
                    
                    return (
                      <div key={n.id || `notice-${idx}`} className="flex items-start justify-between gap-3 bg-white p-3.5 border border-slate-150 rounded-2xl shadow-xs hover:border-slate-300 transition duration-150">
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${badgeColor}`}>
                              {n.priority || 'General'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold">
                              {n.createdAt ? new Date(n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Recent'}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            📢 {n.title}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {n.content}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotice(n.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0 mt-0.5"
                          title="Delete Notice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="space-y-6">
            {/* Top Toolbar: Reset & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-150 shadow-xs">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Doctor Roster & OPD Management</h4>
                  <p className="text-[10px] text-slate-500">{existingDoctors.length} consultant profiles active on hospital portal</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDoctors}
                  className="px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  title="Reset all doctors to default hospital roster"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Defaults</span>
                </button>
              </div>
            </div>

            {/* Doctor Form */}
            <div className={`p-5 rounded-2xl border transition-all space-y-4 ${editingDoctorId ? 'bg-indigo-50/40 border-indigo-200 shadow-xs' : 'bg-slate-50 border-slate-100'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                  <span className={`w-2.5 h-2.5 rounded-full ${editingDoctorId ? 'bg-indigo-600 animate-pulse' : 'bg-emerald-500'}`} />
                  <span>{editingDoctorId ? 'Edit Doctor Profile' : 'Add New Consultant'}</span>
                  {editingDoctorId && (
                    <button 
                      onClick={handleCancelDoctorEdit}
                      className="ml-2 text-[10px] text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-100/70 px-2.5 py-0.5 rounded-lg transition cursor-pointer"
                    >
                      + Switch to Add New
                    </button>
                  )}
                </div>
                {editingDoctorId && (
                  <button 
                    onClick={handleCancelDoctorEdit}
                    className="text-xs text-rose-600 hover:text-rose-800 hover:underline font-bold cursor-pointer"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveDoctor} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Doctor Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text"
                      required
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="e.g. Dr. Rajesh Kumar"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Department / Specialty <span className="text-rose-500">*</span>
                    </label>
                    <select
                      required
                      value={doctorSpecialty}
                      onChange={(e) => setDoctorSpecialty(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    >
                      <option value="">-- Select Department --</option>
                      <option value="🏥 Medicine">🏥 Medicine</option>
                      <option value="🦴 Orthopaedics">🦴 Orthopaedics</option>
                      <option value="✂️ General & Endo-Lap Surgery">✂️ General & Endo-Lap Surgery</option>
                      <option value="👶 Pediatrics & Neonatology">👶 Pediatrics & Neonatology</option>
                      <option value="🤰 Gynaecology & Obstetrics">🤰 Gynaecology & Obstetrics</option>
                      <option value="💧 Urology">💧 Urology</option>
                      <option value="🔪 General Surgery">🔪 General Surgery</option>
                      <option value="🧠 Neurology">🧠 Neurology</option>
                      <option value="🧠 Neuropsychiatry">🧠 Neuropsychiatry</option>
                      <option value="👁️ Ophthalmology">👁️ Ophthalmology</option>
                      <option value="👂 ENT">👂 ENT</option>
                      <option value="🔬 Pathology">🔬 Pathology</option>
                      <option value="🩺 Dermatology">🩺 Dermatology</option>
                      <option value="🦷 Dentistry & Maxillofacial">🦷 Dentistry & Maxillofacial</option>
                      <option value="❤️ Cardiology">❤️ Cardiology</option>
                      <option value="🫁 Pulmonology & Chest Medicine">🫁 Pulmonology & Chest Medicine</option>
                      <option value="🩸 Hematology & Oncology">🩸 Hematology & Oncology</option>
                      <option value="🚑 Emergency & Critical Care">🚑 Emergency & Critical Care</option>
                      <option value="__custom__">➕ Other / Custom Specialty...</option>
                    </select>
                  </div>
                </div>

                {doctorSpecialty === '__custom__' && (
                  <div className="space-y-1 bg-amber-50/50 p-3 rounded-xl border border-amber-200/60">
                    <label className="block text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                      Specify Custom Specialty / Department Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text"
                      required
                      value={customSpecialty}
                      onChange={(e) => setCustomSpecialty(e.target.value)}
                      placeholder="e.g. 🩺 Nephrology & Dialysis"
                      className="w-full text-xs p-2.5 bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium text-slate-800"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Qualifications & Short Bio (Details) <span className="text-rose-500">*</span>
                  </label>
                  <input 
                    type="text"
                    required
                    value={doctorDetails}
                    onChange={(e) => setDoctorDetails(e.target.value)}
                    placeholder="e.g. MBBS, MD (Medicine) | Senior Consultant Physician · 12+ Years Exp."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">OPD Timings / Availability</label>
                    <input 
                      type="text"
                      value={doctorTimings}
                      onChange={(e) => setDoctorTimings(e.target.value)}
                      placeholder="e.g. Mon to Sat (10:00 AM - 4:00 PM)"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Patient Satisfaction / Rating</label>
                    <input 
                      type="text"
                      value={doctorReviews}
                      onChange={(e) => setDoctorReviews(e.target.value)}
                      placeholder="e.g. 99% Patient Satisfaction"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Daily OPD Slot Limit
                    </label>
                    <input 
                      type="number"
                      min={1}
                      max={100}
                      value={doctorMaxSlots}
                      onChange={(e) => setDoctorMaxSlots(e.target.value)}
                      placeholder="e.g. 10 or 20"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                    <p className="text-[9px] text-slate-400">Max online booking slots / day (e.g. 10 for Dr. Ariful Haque)</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-800">Today&apos;s OPD Availability</p>
                    <p className="text-[10px] text-slate-500">Shows &quot;Available Today&quot; or &quot;Not Available Today&quot; on doctor card</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDoctorAvailableToday((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      doctorAvailableToday
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-rose-600 text-white hover:bg-rose-700'
                    }`}
                  >
                    {doctorAvailableToday ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Available Today</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Not Available Today</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                  <div className="space-y-1 md:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Profile Photo</label>
                      <div className="flex bg-slate-200/60 p-0.5 rounded-lg text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => setDoctorImageMode('url')}
                          className={`px-2.5 py-1 rounded-md transition cursor-pointer ${doctorImageMode === 'url' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          Paste Image URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setDoctorImageMode('file')}
                          className={`px-2.5 py-1 rounded-md transition cursor-pointer ${doctorImageMode === 'file' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          Upload File
                        </button>
                      </div>
                    </div>

                    {doctorImageMode === 'url' ? (
                      <div className="space-y-1">
                        <input 
                          type="url"
                          value={doctorAvatar}
                          onChange={(e) => setDoctorAvatar(e.target.value)}
                          placeholder="Paste image URL (e.g. https://images.unsplash.com/... or https://i.ibb.co/...)"
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium"
                        />
                        <p className="text-[10px] text-slate-400">Direct HTTPS image link</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <input 
                          type="file"
                          accept="image/*"
                          onChange={handleDoctorAvatarUpload}
                          className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-xl focus:outline-none cursor-pointer"
                        />
                        <p className="text-[10px] text-slate-400">Select file to auto-compress and attach directly</p>
                      </div>
                    )}
                    {doctorFileLoading && <div className="text-[10px] text-indigo-600 animate-pulse font-bold mt-1">Compressing image...</div>}
                  </div>

                  <div className="flex flex-col items-center justify-center p-2 border border-slate-200 rounded-xl bg-white h-24 w-24 self-center md:self-end mx-auto md:mx-0 shadow-xs shrink-0 overflow-hidden">
                    {doctorAvatar ? (
                      <img 
                        src={doctorAvatar} 
                        alt="Doctor preview" 
                        className="w-full h-full object-cover rounded-lg" 
                        onError={(e) => { (e.target as any).src = '/default-doctor-avatar.jpg'; }} 
                      />
                    ) : (
                      <span className="text-[9px] text-slate-400 text-center font-bold">No Photo</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Extended Biography (Optional)</label>
                  <textarea 
                    value={doctorBio}
                    onChange={(e) => setDoctorBio(e.target.value)}
                    placeholder="Provide detailed clinical experience, background, or surgical expertise..."
                    rows={2}
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Education Details (Optional)</label>
                    <input 
                      type="text" 
                      value={doctorEducation}
                      onChange={(e) => setDoctorEducation(e.target.value)}
                      placeholder="e.g. MBBS, MS, MCH"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Experience Background (Optional)</label>
                    <input 
                      type="text" 
                      value={doctorExperience}
                      onChange={(e) => setDoctorExperience(e.target.value)}
                      placeholder="e.g. Ex-Senior Consultant Surgeon · 14+ Years Clinical Care"
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-slate-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || doctorFileLoading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl disabled:opacity-50 flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : editingDoctorId ? 'Save & Update Consultant Profile' : 'Add Consultant to Active Roster'}
                </button>
              </form>
            </div>

            {/* Doctors Filter & List */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Active Hospital Consultants ({existingDoctors.length})
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    placeholder="Search doctor or specialty..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800"
                  />
                  {doctorSearch && (
                    <button
                      type="button"
                      onClick={() => setDoctorSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {existingDoctors.length === 0 ? (
                <div className="text-center p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-xs text-slate-500 font-medium">
                  No doctors currently found. Click &quot;Reset to Defaults&quot; above to restore standard hospital profiles.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {existingDoctors
                    .filter((d: any) => {
                      if (!doctorSearch.trim()) return true;
                      const q = doctorSearch.toLowerCase().trim();
                      const nameMatch = (d.name || '').toLowerCase().includes(q);
                      const specMatch = (d.specialty || '').toLowerCase().includes(q);
                      const detMatch = (d.details || '').toLowerCase().includes(q);
                      return nameMatch || specMatch || detMatch;
                    })
                    .map((docItem, idx) => {
                      const isCurrentlyEditing = editingDoctorId === docItem.id || editingDoctorId === `local-${docItem.name}`;
                      return (
                        <div 
                          key={docItem.id || `doctor-${idx}`} 
                          className={`p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all border ${
                            isCurrentlyEditing 
                              ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-500/20 shadow-xs' 
                              : 'bg-white border-slate-200 hover:border-indigo-200 shadow-xs'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img 
                              src={docItem.avatar || '/default-doctor-avatar.jpg'} 
                              alt={docItem.name} 
                              className="w-12 h-12 rounded-full object-cover border border-slate-100 shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/default-doctor-avatar.jpg';
                              }}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h5 className="text-xs font-bold text-slate-800 truncate">{docItem.name}</h5>
                                {isCurrentlyEditing && (
                                  <span className="text-[9px] font-bold bg-indigo-600 text-white px-1.5 py-0.2 rounded-full shrink-0">
                                    Editing
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider truncate">{docItem.specialty}</p>
                              <p className="text-[10px] text-slate-500 truncate">{docItem.details}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-[9px] font-black bg-blue-50 text-blue-700 border border-blue-200/80 px-2 py-0.5 rounded-md">
                                  {getDoctorSlotLimit(docItem)} Slots / Day
                                </span>
                                {docItem.timings && (
                                  <p className="text-[9px] text-slate-400 truncate flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5" />
                                    <span>{docItem.timings}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleDoctorAvailability(docItem)}
                              className={`min-h-[34px] px-2.5 py-1.5 rounded-xl transition text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                                docItem.availableToday !== false
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              }`}
                              title="Toggle Today's OPD Availability"
                            >
                              {docItem.availableToday !== false ? (
                                <>
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                  <span>Available Today</span>
                                </>
                              ) : (
                                <>
                                  <X className="w-3.5 h-3.5 shrink-0" />
                                  <span>Not Available</span>
                                </>
                              )}
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleEditDoctor(docItem)}
                              className="min-h-[34px] px-3 py-1.5 text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                              title="Edit Consultant Details"
                            >
                              <span>Edit</span>
                            </button>
                            <button 
                              type="button"
                              aria-label="Remove Consultant"
                              onClick={() => handleDeleteDoctor(docItem)}
                              className="w-9 h-9 inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
                              title="Remove Consultant"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Modern custom confirmation modal to avoid sandboxed iframe window.confirm blockages */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <span className="p-2 bg-rose-50 rounded-full text-base">⚠️</span>
              <h4 className="text-sm font-bold text-slate-800">{confirmModal.title}</h4>
            </div>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(prev => ({ ...prev, isOpen: false }));
                }}
                className="min-h-[40px] px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition cursor-pointer whitespace-nowrap"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
