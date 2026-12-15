import React, { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Headset,
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  X,
  AlertCircle,
  Fingerprint,
} from 'lucide-react';
import type { UserRole } from '../../types';

interface AuthLoginModalProps {
  open: boolean;
  initialRole: UserRole;
  firebaseUserEmail?: string | null;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onAuthenticate: (payload: {
    email: string;
    password: string;
    role: UserRole;
    remember: boolean;
  }) => Promise<void>;
}

export const AuthLoginModal: React.FC<AuthLoginModalProps> = ({
  open,
  initialRole,
  firebaseUserEmail,
  onClose,
  onGoogleSignIn,
  onGoogleSignOut,
  onAuthenticate,
}) => {
  const [selectedRole, setSelectedRole] = useState<'admin' | 'doctor'>(
    initialRole === 'doctor' ? 'doctor' : 'admin'
  );
  const [email, setEmail] = useState('admin@divyadrusti.com');
  const [password, setPassword] = useState('optics2026');
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleGoogleClick = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await onGoogleSignIn();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const applyDemo = (type: 'admin' | 'doctor' | 'reception') => {
    setErrorMsg('');
    if (type === 'admin') {
      setSelectedRole('admin');
      setEmail('admin@divyadrusti.com');
      setPassword('optics2026');
    } else if (type === 'doctor') {
      setSelectedRole('doctor');
      setEmail('dr.verma@divyadrusti.com');
      setPassword('optics2026');
    } else {
      setSelectedRole('doctor');
      setEmail('reception@divyadrusti.com');
      setPassword('optics2026');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please provide both staff email and access password.');
      return;
    }
    setLoading(true);
    try {
      const targetRole: UserRole =
        email.toLowerCase().includes('reception') || email.toLowerCase().includes('staff')
          ? 'staff'
          : selectedRole;
      await onAuthenticate({
        email: email.trim(),
        password,
        role: targetRole,
        remember: rememberMe,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3.5"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-md max-h-[92vh] flex flex-col overflow-y-auto border border-slate-100 custom-scrollbar">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-sky-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight flex items-center gap-2">
                Divya Drusti Opticals
                <span className="text-[10px] font-mono text-teal-300">· Firebase Auth</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" /> Staff &amp; Doctor Cloud Access
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Firebase Google Sign-In Section */}
        <div className="p-3.5 bg-sky-50/80 border-b border-sky-200 space-y-2">
          {firebaseUserEmail ? (
            <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-xl p-2.5 text-xs">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-emerald-700">
                  Cloud Synced via Google Auth
                </p>
                <p className="font-mono font-bold text-slate-800 truncate">{firebaseUserEmail}</p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  try {
                    await onGoogleSignOut();
                    onClose();
                  } finally {
                    setLoading(false);
                  }
                }}
                className="px-2.5 py-1.5 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleClick}
              className="w-full py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 shadow-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              <span>{loading ? 'Connecting to Firebase...' : 'Sign in with Google (Cloud Firestore Sync)'}</span>
            </button>
          )}
        </div>

        {/* Role Tabs + Quick Demo Fill */}
        <div className="p-3.5 pb-2 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-2 p-1 bg-slate-200/80 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSelectedRole('admin')}
              className={`py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedRole === 'admin'
                  ? 'text-slate-800 bg-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('doctor')}
              className={`py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedRole === 'doctor'
                  ? 'text-slate-800 bg-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Doctor / Optom</span>
            </button>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-500" /> Quick Demo Fill
              </span>
              <span className="text-[10px] text-slate-400">Click to autofill credentials</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyDemo('admin')}
                className="text-[11px] bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 hover:border-sky-300 font-medium px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-sky-600" /> Dr. Sharma (Admin)
              </button>
              <button
                type="button"
                onClick={() => applyDemo('doctor')}
                className="text-[11px] bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-700 border border-slate-200 hover:border-teal-300 font-medium px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <UserCheck className="w-3 h-3 text-teal-600" /> Dr. Verma (Optometrist)
              </button>
              <button
                type="button"
                onClick={() => applyDemo('reception')}
                className="text-[11px] bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 font-medium px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <Headset className="w-3 h-3 text-indigo-500" /> Front Desk
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 text-xs">
          {errorMsg && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Staff Email / Clinic ID *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. admin@divyadrusti.com"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
              />
              <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password *</label>
              <span className="text-[10px] text-slate-400">
                Demo pass: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-600">optics2026</code>
              </span>
            </div>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-10 py-2.5 focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
              />
              <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2.5 top-2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Toggle password visibility"
              >
                {showPwd ? <EyeOff className="w-3.5 h-3.5 text-sky-600" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Authorized Portal Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`border rounded-xl p-2 flex items-center gap-2 cursor-pointer transition ${
                  selectedRole === 'admin' ? 'border-sky-400 bg-sky-50/50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="authRole"
                  checked={selectedRole === 'admin'}
                  onChange={() => setSelectedRole('admin')}
                  className="accent-sky-600"
                />
                <div className="text-[11px]">
                  <p className="font-bold text-slate-800">Admin</p>
                  <p className="text-[10px] text-slate-500">Full clinical &amp; DB access</p>
                </div>
              </label>
              <label
                className={`border rounded-xl p-2 flex items-center gap-2 cursor-pointer transition ${
                  selectedRole === 'doctor' ? 'border-teal-400 bg-teal-50/50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="authRole"
                  checked={selectedRole === 'doctor'}
                  onChange={() => setSelectedRole('doctor')}
                  className="accent-teal-600"
                />
                <div className="text-[11px]">
                  <p className="font-bold text-slate-800">Optometrist</p>
                  <p className="text-[10px] text-slate-500">Rx &amp; clinical exams</p>
                </div>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-sky-600"
              />
              <span>Remember this device (30 days)</span>
            </label>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
              <ShieldCheck className="w-3 h-3" /> 256-bit SSL
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 disabled:opacity-60 text-white font-bold text-xs py-3 rounded-xl transition shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Validating Session & CSRF...' : 'Authenticate & Sign In'}
          </button>
        </form>

        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[10px] text-slate-400 flex items-center justify-center gap-1.5">
          <Fingerprint className="w-3.5 h-3.5" />
          <span>Protected by SameSite=Strict CSRF tokens &amp; immutable audit logging</span>
        </div>
      </div>
    </div>
  );
};
