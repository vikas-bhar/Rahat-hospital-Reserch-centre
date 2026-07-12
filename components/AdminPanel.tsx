'use client'

import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { Lock, Mail, LogOut, PlusCircle, Image as ImageIcon, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface AdminPanelProps {
  onClose?: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [notice, setNotice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [addingNotice, setAddingNotice] = useState(false);
  const [addingImage, setAddingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setSuccessMessage('Successfully logged in!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      console.error('Error logging in: ', e);
      setErrorMessage(e.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notice) return;
    setAddingNotice(true);
    setErrorMessage('');
    try {
      await addDoc(collection(db, 'notices'), {
        content: notice,
        createdAt: new Date().toISOString()
      });
      setNotice('');
      setSuccessMessage('Notice successfully added to public feed!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      console.error('Error adding document: ', e);
      setErrorMessage('Failed to add notice. Please try again.');
    } finally {
      setAddingNotice(false);
    }
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return;
    setAddingImage(true);
    setErrorMessage('');
    try {
      await addDoc(collection(db, 'images'), {
        url: imageUrl,
        createdAt: new Date().toISOString()
      });
      setImageUrl('');
      setSuccessMessage('Image successfully added to gallery!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (e: any) {
      console.error('Error adding document: ', e);
      setErrorMessage('Failed to add image. Please try again.');
    } finally {
      setAddingImage(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSuccessMessage('Logged out successfully.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (e: any) {
      console.error('Logout error: ', e);
    }
  };

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-outfit">Admin Portal</h2>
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
        <form onSubmit={handleAddNotice} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3.5">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Publish Public Notice</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={notice}
              onChange={(e) => setNotice(e.target.value)}
              placeholder="e.g. Dr. Ariful Hoque is available till 6:00 PM today..."
              className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              required
            />
            <button 
              type="submit" 
              disabled={addingNotice}
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm transition shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {addingNotice ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
              Publish
            </button>
          </div>
        </form>

        {/* Add Gallery Image Form */}
        <form onSubmit={handleAddImage} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3.5">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span>Add Gallery Image</span>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              required
            />
            <button 
              type="submit" 
              disabled={addingImage}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm transition shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {addingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
              Add URL
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

