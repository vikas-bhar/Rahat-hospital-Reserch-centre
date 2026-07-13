'use client'

import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { Lock, Mail, LogOut, PlusCircle, Image as ImageIcon, FileText, CheckCircle2, AlertCircle, Loader2, Upload, X, FileImage, Link, Trash2 } from 'lucide-react';

interface AdminPanelProps {
  onClose?: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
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

  // Interactive gallery image upload states
  const [imageTitle, setImageTitle] = useState('');
  const [imageDesc, setImageDesc] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');

  // Existing content management states
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [existingNotices, setExistingNotices] = useState<any[]>([]);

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
          const maxDim = 1000; // Optimal HD bounding box dimension for public screens & performance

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
            ctx.drawImage(img, 0, 0, width, height);
            // Compress as JPEG to save size dramatically (Base64 is fully compatible)
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
            resolve(compressedBase64);
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => reject(new Error('Failed to load image file. Please use a standard image format (JPEG, PNG, WebP).'));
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
    };
  };

  useEffect(() => {
    // Check if there is a local admin session active
    const localAdmin = localStorage.getItem('raahat_local_admin');
    if (localAdmin) {
      try {
        setUser(JSON.parse(localAdmin));
      } catch {
        setUser(null);
      }
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        // Only reset if there is no active local admin session
        if (!localStorage.getItem('raahat_local_admin')) {
          setUser(null);
        }
      }
    });

    const getLocalImages = () => {
      try {
        return JSON.parse(localStorage.getItem('raahat_local_images') || '[]');
      } catch {
        return [];
      }
    };

    const getLocalNotices = () => {
      try {
        return JSON.parse(localStorage.getItem('raahat_local_notices') || '[]');
      } catch {
        return [];
      }
    };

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

    // Sync state on local updates (dispatched from admin forms)
    const handleLocalUpdate = () => {
      setExistingImages(getLocalImages());
      setExistingNotices(getLocalNotices());
    };
    window.addEventListener('raahat_images_updated', handleLocalUpdate);
    window.addEventListener('raahat_notices_updated', handleLocalUpdate);

    return () => {
      unsubscribeAuth();
      unsubscribeImages();
      unsubscribeNotices();
      window.removeEventListener('raahat_images_updated', handleLocalUpdate);
      window.removeEventListener('raahat_notices_updated', handleLocalUpdate);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setErrorMessage('');

    const formattedEmail = email.trim().toLowerCase();
    const isLocalAdmin = formattedEmail === 'admin@raahathospital.com' && (password === 'admin123' || password === 'admin');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setSuccessMessage('Successfully logged in!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      console.warn('Firebase authentication failed, checking local credentials fallback...', e);
      if (isLocalAdmin) {
        // Allow fallback bypass for local administrative testing
        const mockUser = { email: 'admin@raahathospital.com', uid: 'local-admin-preview-uid' };
        localStorage.setItem('raahat_local_admin', JSON.stringify(mockUser));
        setUser(mockUser);
        setSuccessMessage('Logged in successfully in developer preview mode!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        if (e.code === 'auth/operation-not-allowed' || e.message?.includes('operation-not-allowed')) {
          setErrorMessage('Email/Password login is not enabled in your Firebase console. For instant preview testing, please sign in with: Email: admin@raahathospital.com, Password: admin123');
        } else {
          setErrorMessage(e.message || 'Login failed. Please check credentials.');
        }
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
        const localNotices = JSON.parse(localStorage.getItem('raahat_local_notices') || '[]');
        const newNotice = {
          id: 'local-' + Date.now(),
          title: finalTitle,
          content: notice.trim(),
          priority: noticePriority,
          createdAt: new Date().toISOString()
        };
        localNotices.unshift(newNotice);
        localStorage.setItem('raahat_local_notices', JSON.stringify(localNotices));
        
        // Dispatch custom event to notify PublicNotices immediately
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
      if (!imageUrl) {
        setErrorMessage('Please enter a valid image URL.');
        return;
      }
      finalUrl = imageUrl;
    }

    setAddingImage(true);
    setErrorMessage('');

    const titleValue = imageTitle.trim() || 'Raahat Care Facility';
    const descValue = imageDesc.trim() || 'Uploaded hospital gallery view';

    try {
      await addDoc(collection(db, 'images'), {
        url: finalUrl,
        title: titleValue,
        desc: descValue,
        createdAt: new Date().toISOString()
      });
      
      setImageUrl('');
      setImageTitle('');
      setImageDesc('');
      setSelectedFile(null);
      
      // Dispatch a custom event to notify components immediately
      window.dispatchEvent(new Event('raahat_images_updated'));
      
      setSuccessMessage('Image successfully uploaded and added to public gallery!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      console.warn('Failed to add image to Firestore, saving to Local Storage fallback...', e);
      try {
        const localImages = JSON.parse(localStorage.getItem('raahat_local_images') || '[]');
        const newImage = {
          id: 'local-' + Date.now(),
          url: finalUrl,
          title: titleValue,
          desc: descValue,
          createdAt: new Date().toISOString()
        };
        localImages.unshift(newImage);
        localStorage.setItem('raahat_local_images', JSON.stringify(localImages));
        
        window.dispatchEvent(new Event('raahat_images_updated'));
        
        setImageUrl('');
        setImageTitle('');
        setImageDesc('');
        setSelectedFile(null);
        setSuccessMessage('Image uploaded successfully (stored locally for instant preview)!');
        setTimeout(() => setSuccessMessage(''), 4000);
      } catch (err) {
        setErrorMessage('Failed to add image. Please try again.');
      }
    } finally {
      setAddingImage(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this image from the public gallery?')) return;
    try {
      if (id.startsWith('local-')) {
        const local = JSON.parse(localStorage.getItem('raahat_local_images') || '[]');
        const updated = local.filter((img: any) => img.id !== id);
        localStorage.setItem('raahat_local_images', JSON.stringify(updated));
        window.dispatchEvent(new Event('raahat_images_updated'));
        setSuccessMessage('Image removed successfully.');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        await deleteDoc(doc(db, 'images', id));
        setSuccessMessage('Image successfully deleted from gallery!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      setErrorMessage('Failed to delete image: ' + err.message);
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      if (id.startsWith('local-')) {
        const local = JSON.parse(localStorage.getItem('raahat_local_notices') || '[]');
        const updated = local.filter((item: any) => item.id !== id);
        localStorage.setItem('raahat_local_notices', JSON.stringify(updated));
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
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('raahat_local_admin');
      await signOut(auth);
      setUser(null);
      setSuccessMessage('Logged out successfully.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      console.error('Logout error: ', e);
      localStorage.removeItem('raahat_local_admin');
      setUser(null);
    }
  };

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-outfit">Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">Authorized clinical & administrative staff only</p>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
                placeholder="admin@raahathospital.com" 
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-outfit">Admin Panel</h2>
          <p className="text-xs text-slate-500 mt-0.5">Logged in as {user.email}</p>
        </div>
        <button 
          onClick={handleLogout} 
          className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-700 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Admin Operations Grid */}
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
            <div className="flex gap-2">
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
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs tracking-wider uppercase transition shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {addingNotice ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                Publish
              </button>
            </div>
          </div>
        </form>

        {/* Add Gallery Image Form */}
        <form onSubmit={handleAddImage} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>Add Gallery Image</span>
            </div>
            
            {/* Mode Selector Tabs */}
            <div className="flex bg-slate-200/60 p-0.5 rounded-lg text-xs font-bold">
              <button
                type="button"
                onClick={() => { setUploadMode('file'); setErrorMessage(''); }}
                className={`px-3 py-1 rounded-md transition ${uploadMode === 'file' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <span className="flex items-center gap-1">
                  <Upload className="w-3 h-3" /> File Upload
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

          {/* Optional Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Image Title (Optional)</label>
              <input
                type="text"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="e.g., Advanced CT Scan Suite"
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Description (Optional)</label>
              <input
                type="text"
                value={imageDesc}
                onChange={(e) => setImageDesc(e.target.value)}
                placeholder="e.g., New diagnosis equipment installed..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
              />
            </div>
          </div>

          {/* Dynamic Input Region */}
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                    Ready to publish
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
                  placeholder="https://example.com/hospital-photo.jpg"
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition font-medium"
                />
              </div>
              {imageUrl && imageUrl.startsWith('http') && (
                <div className="flex justify-center">
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden border shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="URL Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as any).style.display = 'none'; }} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Button */}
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
                Publish to Gallery Notice Board
              </>
            )}
          </button>
        </form>

        {/* Manage Gallery Images */}
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span>Manage Gallery ({existingImages.length})</span>
          </div>

          {existingImages.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4">No gallery images uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
              {existingImages.map((img) => (
                <div key={img.id} className="group relative bg-white border rounded-xl overflow-hidden shadow-xs flex flex-col justify-between">
                  <div className="relative aspect-video w-full bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      className="absolute top-1.5 right-1.5 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-lg shadow-md hover:scale-105 transition duration-150 cursor-pointer"
                      title="Delete Image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-2 bg-slate-50/50">
                    <p className="text-[10px] font-bold text-slate-800 truncate" title={img.title}>{img.title || 'Untitled Image'}</p>
                    <p className="text-[9px] text-slate-400 truncate" title={img.desc}>{img.desc || 'No description'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Manage Notices */}
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Manage Notices ({existingNotices.length})</span>
          </div>

          {existingNotices.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4">No active notices published yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {existingNotices.map((n) => {
                let badgeColor = "bg-blue-50 text-blue-600 border border-blue-100";
                if (n.priority === 'Emergency') badgeColor = "bg-rose-50 text-rose-600 border border-rose-100";
                else if (n.priority === 'Important') badgeColor = "bg-amber-50 text-amber-700 border border-amber-100";
                
                return (
                  <div key={n.id} className="flex items-start justify-between gap-3 bg-white p-3.5 border border-slate-150 rounded-2xl shadow-xs hover:border-slate-300 transition duration-150">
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
                        📢 {n.title || 'Announcement'}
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
    </div>
  );
}

