import React, { useState, useRef, useEffect } from 'react';
import {
  Glasses,
  PieChart,
  UserPlus,
  History,
  FileSpreadsheet,
  CalendarCheck,
  Stethoscope,
  ChevronDown,
  ShieldCheck,
  UserCheck,
  Headset,
  Check,
  Plus,
  Cookie,
  Server,
  ClipboardList,
  LogOut,
  KeyRound,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import type { ClinicUser, DoctorProfile } from '../types';

export type TabId = 'dashboard' | 'register' | 'profile' | 'records';

interface HeaderProps {
  activeTab: TabId;
  onSwitchTab: (tab: TabId) => void;
  currentUser: ClinicUser;
  doctors: DoctorProfile[];
  activeDoctorFullName: string;
  onAssignDoctor: (fullName: string) => void;
  onOpenManageDoctors: () => void;
  onOpenOpdSchedule: (mode?: 'today' | 'book' | 'config' | 'queue') => void;
  onOpenCookieSettings: () => void;
  onOpenApiConfig: () => void;
  isBackendOnline: boolean;
  onOpenLoginModal: () => void;
  onSwitchRole: (role: 'admin' | 'doctor' | 'staff') => void;
  onOpenAuditLogs: () => void;
  onLogout: () => void;
  firebaseUserEmail?: string | null;
  onGoogleSignIn: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSwitchTab,
  currentUser,
  doctors,
  activeDoctorFullName,
  onAssignDoctor,
  onOpenManageDoctors,
  onOpenOpdSchedule,
  onOpenCookieSettings,
  onOpenApiConfig,
  isBackendOnline,
  onOpenLoginModal,
  onSwitchRole,
  onOpenAuditLogs,
  onLogout,
  firebaseUserEmail,
  onGoogleSignIn,
}) => {
  const [doctorMenuOpen, setDoctorMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const docMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (docMenuRef.current && !docMenuRef.current.contains(e.target as Node)) {
        setDoctorMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeDocShort = activeDoctorFullName.split(',')[0].trim();

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSwitchTab('dashboard')}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 shrink-0 cursor-pointer"
              title="Go to Dashboard"
            >
              <Glasses className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 leading-tight text-base sm:text-lg truncate">
                  Divya Drusti Opticals
                </h1>
                <span className="text-[11px] font-semibold text-emerald-700 hidden sm:inline whitespace-nowrap">
                  · Active
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-slate-500">
                <span className="font-medium flex items-center gap-1 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 text-sky-600 shrink-0" />
                  Clinic Management System
                </span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
                <span className="text-[10px] font-semibold text-sky-800 hidden md:inline whitespace-nowrap">
                  Govt. Authorized Optical Center
                </span>
                <span className="hidden lg:inline text-slate-300" aria-hidden="true">·</span>
                <span className="text-[10px] font-mono text-emerald-800 hidden lg:inline whitespace-nowrap">
                  CEA Reg: CEA/OPT-DL/2024/09842
                </span>
                <span className="hidden xl:inline text-slate-300" aria-hidden="true">·</span>
                <span className="text-[10px] font-mono text-indigo-800 hidden xl:inline whitespace-nowrap">
                  ABDM: HP-NDHM-90218
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                activeTab === 'dashboard'
                  ? 'font-bold text-sky-700 bg-white shadow-xs'
                  : 'font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <PieChart className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('register')}
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                activeTab === 'register'
                  ? 'font-bold text-sky-700 bg-white shadow-xs'
                  : 'font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              New Patient
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('profile')}
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                activeTab === 'profile'
                  ? 'font-bold text-sky-700 bg-white shadow-xs'
                  : 'font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Visits &amp; Rx
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('records')}
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                activeTab === 'records'
                  ? 'font-bold text-sky-700 bg-white shadow-xs'
                  : 'font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Patient Directory
            </button>
            <button
              type="button"
              onClick={() => onOpenOpdSchedule('today')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
              title="View & Manage Doctor OPD Visiting Timings & Patient Testing Slots"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>OPD Timings &amp; Slots</span>
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Active Prescribing Doctor Dropdown */}
            <div className="relative hidden sm:block" ref={docMenuRef}>
              <button
                type="button"
                onClick={() => setDoctorMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100/80 border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky-800 transition whitespace-nowrap"
              >
                <Stethoscope className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="text-[10px] text-sky-600 font-medium hidden xl:inline">Prescribing:</span>
                <span className="font-bold text-sky-900 max-w-[140px] truncate">{activeDocShort}</span>
                <ChevronDown className="w-3 h-3 text-sky-500 shrink-0" />
              </button>

              {doctorMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Admin Doctor Assignment
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-emerald-700">Admin Control</span>
                  </div>
                  <div className="p-1 space-y-1 max-h-64 overflow-y-auto custom-scrollbar">
                    {doctors.map((doc) => {
                      const isSelected = activeDoctorFullName === doc.fullName || activeDoctorFullName.includes(doc.name);
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            onAssignDoctor(doc.fullName);
                            setDoctorMenuOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded-lg hover:bg-sky-50 flex items-center justify-between transition ${
                            isSelected ? 'bg-sky-50/70' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                doc.colorTheme === 'sky'
                                  ? 'bg-sky-100 text-sky-700'
                                  : doc.colorTheme === 'teal'
                                  ? 'bg-teal-100 text-teal-700'
                                  : 'bg-indigo-100 text-indigo-700'
                              }`}
                            >
                              {doc.isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">{doc.name}</p>
                              <p className="text-[10px] text-slate-500 truncate">{doc.qualification}</p>
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDoctorMenuOpen(false);
                        onOpenManageDoctors();
                      }}
                      className="w-full py-1.5 px-2 text-center text-xs font-bold text-sky-700 hover:bg-sky-50 rounded-lg flex items-center justify-center gap-1.5 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Manage &amp; Register Clinic Doctors
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cookie Settings */}
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition whitespace-nowrap"
              title="Manage HIPAA & Privacy Cookie Preferences"
            >
              <Cookie className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="hidden lg:inline">Cookies</span>
            </button>

            {/* API Config */}
            <button
              type="button"
              onClick={onOpenApiConfig}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition whitespace-nowrap"
              title="Configure Backend & Cloud Sync"
            >
              <Server className={`w-3.5 h-3.5 shrink-0 ${firebaseUserEmail || isBackendOnline ? 'text-emerald-600' : 'text-amber-600'}`} />
              <span className="hidden lg:inline">
                {firebaseUserEmail ? 'Firebase Synced' : isBackendOnline ? 'API Synced' : 'API Local'}
              </span>
            </button>

            {/* User Session Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition whitespace-nowrap"
              >
                {currentUser.role === 'admin' ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                ) : currentUser.role === 'doctor' ? (
                  <UserCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                ) : (
                  <Headset className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                )}
                <span className="hidden sm:inline max-w-[130px] truncate">{currentUser.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                  <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                    <p className="text-[11px] text-slate-400 font-medium">Session &amp; Roles</p>
                    <span className="text-[10px] font-mono font-bold text-emerald-700">
                      {firebaseUserEmail ? 'Cloud Auth' : 'Authenticated'}
                    </span>
                  </div>
                  {firebaseUserEmail ? (
                    <div className="px-3 py-1.5 bg-emerald-50/70 border-b border-emerald-100 text-[10px] font-mono text-emerald-800 truncate">
                      Google: {firebaseUserEmail}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onGoogleSignIn();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100/70 font-bold flex items-center justify-between border-b border-slate-100"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Sign in with Google
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onOpenLoginModal();
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-sky-700 bg-sky-50/60 hover:bg-sky-100/70 font-semibold flex items-center justify-between border-b border-slate-100"
                  >
                    <span className="flex items-center gap-2">
                      <KeyRound className="w-3.5 h-3.5 text-sky-600" />
                      Authenticate / Switch User
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-sky-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchRole('admin');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-sky-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                      Dr. Sharma (Admin)
                    </span>
                    {currentUser.role === 'admin' && <Check className="w-3.5 h-3.5 text-sky-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchRole('doctor');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-sky-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                      Dr. Verma (Optometrist)
                    </span>
                    {currentUser.role === 'doctor' && <Check className="w-3.5 h-3.5 text-teal-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchRole('staff');
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-sky-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Headset className="w-3.5 h-3.5 text-indigo-600" />
                      Reception Staff (Read-Only Rx)
                    </span>
                    {currentUser.role === 'staff' && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onOpenAuditLogs();
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <ClipboardList className="w-3.5 h-3.5 text-slate-400" />
                    View Audit Logs
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Secure Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Nav */}
      <nav className="block md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 py-1 px-4 shadow-lg">
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => onSwitchTab('dashboard')}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition ${
              activeTab === 'dashboard' ? 'text-sky-600 font-bold' : 'text-slate-400 hover:text-sky-600 font-medium'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Admin</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('register')}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition ${
              activeTab === 'register' ? 'text-sky-600 font-bold' : 'text-slate-400 hover:text-sky-600 font-medium'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Register</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('profile')}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition ${
              activeTab === 'profile' ? 'text-sky-600 font-bold' : 'text-slate-400 hover:text-sky-600 font-medium'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Visits</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('records')}
            className={`flex flex-col items-center justify-center min-h-[44px] py-1 transition ${
              activeTab === 'records' ? 'text-sky-600 font-bold' : 'text-slate-400 hover:text-sky-600 font-medium'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Records</span>
          </button>
        </div>
      </nav>
    </>
  );
};
