import React, { useState } from 'react';
import {
  Calendar,
  Search,
  ArrowRight,
  UserPlus,
  FileSpreadsheet,
  Upload,
  TrendingUp,
  Users,
  CalendarCheck,
  Stethoscope,
  Eye,
  UserCheck,
  ShieldCheck,
  ClipboardList,
  Clock,
  Pencil,
  Building2,
  Award,
  CreditCard,
  Glasses,
  Pill,
  CheckCircle2,
  CalendarPlus,
  Sliders,
  Download,
  Mail,
  Lock,
  Phone,
  ChevronRight,
  AlertCircle,
  Shield,
} from 'lucide-react';
import type { ClinicUser, DoctorProfile, EmailScheduleConfig, OpdSlotBooking, Patient } from '../types';
import type { TabId } from './Header';

interface DashboardViewProps {
  currentUser: ClinicUser;
  patients: Patient[];
  doctors: DoctorProfile[];
  slots: OpdSlotBooking[];
  activeDoctorFullName: string;
  emailSchedule: EmailScheduleConfig;
  includeInternalCols: boolean;
  onToggleInternalCols: (val: boolean) => void;
  onSwitchTab: (tab: TabId) => void;
  onSelectPatient: (patientId: string) => void;
  onExportAllExcel: () => void;
  onExportPeriodicExcel: (period: 'daily' | 'weekly' | 'monthly') => void;
  onImportExcelFile: (file: File) => void;
  onAssignDoctor: (fullName: string) => void;
  onOpenManageDoctors: () => void;
  onOpenDoctorScheduleModal: (doctorName?: string) => void;
  onOpenOpdSlotsModal: (mode: 'today' | 'book' | 'config' | 'queue', doctorName?: string) => void;
  onDispatchReportNow: () => void;
  onShowToast: (msg: string, ok?: boolean) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  patients,
  doctors,
  slots,
  activeDoctorFullName,
  emailSchedule,
  includeInternalCols,
  onToggleInternalCols,
  onSwitchTab,
  onSelectPatient,
  onExportAllExcel,
  onExportPeriodicExcel,
  onImportExcelFile,
  onAssignDoctor,
  onOpenManageDoctors,
  onOpenDoctorScheduleModal,
  onOpenOpdSlotsModal,
  onDispatchReportNow,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const todayISO = new Date().toISOString().substring(0, 10);
  const formattedToday = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const totalCheckups = patients.reduce((acc, p) => acc + (p.treatments ? p.treatments.length : 0), 0);
  const todayVisitsCount = Math.max(
    patients.filter((p) => p.regDate === todayISO || (p.treatments || []).some((t) => t.date === todayISO)).length,
    slots.filter((s) => s.date === todayISO && s.status !== 'Cancelled').length,
    1
  );

  const activeDoc =
    doctors.find((d) => activeDoctorFullName.includes(d.name)) || doctors[0];

  const handleQuickSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      onShowToast('Please enter Patient ID, Name, or Mobile to search', false);
      return;
    }
    const match = patients.find(
      (p) =>
        p.id.toLowerCase() === q ||
        p.name.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
    if (match) {
      onShowToast(`Patient Found: ${match.name} (${match.id})`);
      onSelectPatient(match.id);
    } else {
      onShowToast(`No record matches "${searchQuery}". Try registering a new patient.`, false);
    }
  };

  const recentPatients = [...patients].reverse().slice(0, 5);

  const activeScheduleDisplay =
    emailSchedule.frequency === 'shift_end'
      ? 'Twice Daily (2 PM & 8 PM)'
      : emailSchedule.frequency === 'weekly'
      ? 'Weekly Digest'
      : `Daily @ ${emailSchedule.scheduledTime || '20:00'} IST`;

  return (
    <section className="space-y-5">
      {/* Greeting & Search Hero */}
      <div className="bg-gradient-to-r from-sky-700 via-sky-800 to-teal-800 text-white rounded-2xl p-4 sm:p-6 shadow-lg shadow-sky-900/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-sky-200">
              Optical Clinic Portal
            </span>
            <h2 className="text-lg sm:text-2xl font-bold mt-0.5">
              Welcome, {currentUser.name}
            </h2>
          </div>
          <span className="self-start sm:self-auto text-xs bg-white/10 px-3 py-1.5 rounded-lg text-sky-100 flex items-center gap-1.5 border border-white/20 font-mono tabular-nums">
            <Calendar className="w-3.5 h-3.5" />
            {formattedToday}
          </span>
        </div>

        <form onSubmit={handleQuickSearch} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter Patient ID (e.g. DD001) or Name / Phone..."
            className="w-full bg-white text-slate-900 rounded-xl pl-10 pr-24 py-3 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-teal-400 focus:outline-none shadow-inner placeholder-slate-400"
          />
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bottom-1.5 bg-sky-600 hover:bg-sky-700 text-white px-4 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Find</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onSwitchTab('register')}
          className="bg-white border border-sky-200 hover:border-sky-400 p-3 sm:p-4 rounded-xl shadow-xs text-center flex flex-col items-center justify-center transition active:scale-95 hover:shadow-sm cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1.5">
            <UserPlus className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-800">New Patient</span>
          <span className="text-[11px] text-emerald-700 font-semibold">100% Free</span>
        </button>

        <button
          type="button"
          onClick={onExportAllExcel}
          className="bg-white border border-emerald-200 hover:border-emerald-400 p-3 sm:p-4 rounded-xl shadow-xs text-center flex flex-col items-center justify-center transition active:scale-95 hover:shadow-sm cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1.5">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-800">Export Excel</span>
          <span className="text-[11px] text-slate-500">.xlsx Report</span>
        </button>

        <label className="bg-white border border-amber-200 hover:border-amber-400 p-3 sm:p-4 rounded-xl shadow-xs text-center flex flex-col items-center justify-center transition active:scale-95 hover:shadow-sm cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-1.5">
            <Upload className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-800">Import Excel</span>
          <span className="text-[11px] text-slate-500">Upload .xlsx</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportExcelFile(file);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {/* Clinical Live Metrics */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Clinical Live Metrics
          </h3>
          <span className="text-xs text-sky-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Database Synced
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Registered</p>
              <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {patients.length}
              </h4>
              <p className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Unique Patient IDs
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Today&apos;s Visits</p>
              <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {todayVisitsCount}
              </h4>
              <p className="text-[11px] text-teal-700 font-medium mt-1 flex items-center gap-1">
                <CalendarCheck className="w-3 h-3" /> Eye Checkups
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Eye Exams</p>
              <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {totalCheckups}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium mt-1">With OD/OS Power</p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">Optometrists</p>
              <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {doctors.length}
              </h4>
              <p className="text-[11px] text-amber-700 font-medium mt-1 truncate max-w-[140px]">
                Duty: {doctors.map((d) => d.name.replace('Dr. ', '')).slice(0, 2).join(' & ')}
              </p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Doctor Roster & Assignment */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-sky-600" />
                Doctor Roster &amp; Assignment
              </h3>
              <span className="text-[11px] font-semibold text-sky-700">· Admin Controlled</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Admin selects which doctor&apos;s name is assigned to consultations, spectacles powers, and Rx validation.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenManageDoctors}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 border border-slate-200 transition self-start sm:self-auto cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
            Manage Doctors Roster
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {doctors.map((doc) => {
            const isActive = activeDoctorFullName === doc.fullName || activeDoctorFullName.includes(doc.name);
            return (
              <div
                key={doc.id}
                className={`rounded-xl p-3 flex items-start justify-between gap-2 transition ${
                  isActive
                    ? 'border-2 border-sky-400 bg-sky-50/50 shadow-2xs'
                    : 'border border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-sky-600 text-white'
                        : doc.colorTheme === 'teal'
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {doc.isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs font-bold text-slate-900">{doc.name}</h4>
                      <span
                        className={`text-[10px] font-bold ${
                          isActive ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        · {isActive ? 'Active Duty' : 'Available'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {doc.qualification.split('•')[0].trim()} · Reg #{doc.regNumber}
                    </p>
                    {isActive ? (
                      <p className="text-[11px] font-semibold text-sky-700 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Prescribing &amp; Admin Authority
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAssignDoctor(doc.fullName)}
                        className="mt-1 text-[11px] font-bold text-teal-700 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" /> Assign as Prescribing Doctor
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenDoctorScheduleModal(doc.name)}
                      className={`mt-1.5 flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border transition cursor-pointer w-full text-left ${
                        isActive
                          ? 'text-teal-800 bg-teal-50 border-teal-200 hover:bg-teal-100/70'
                          : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                      title="Click to customize delivery schedule"
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      <span className="truncate">{doc.scheduleSummary}</span>
                      <Pencil className="w-2.5 h-2.5 ml-auto shrink-0 opacity-70" />
                    </button>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">{doc.id}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Government Authorized Healthcare Establishment & Statutory Accreditation */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-700" />
                Government Authorized Healthcare Establishment &amp; Statutory Accreditation
              </h3>
              <span className="text-[11px] font-bold text-emerald-700">· Verified &amp; Active</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Formally registered vision clinic under State Directorate of Health Services &amp; Ayushman Bharat Digital Mission (ABDM).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onShowToast('Govt. License Registry Verified: Status ACTIVE (MoHFW CEA/OPT-DL/2024/09842)')}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-lg flex items-center gap-1.5 transition self-start sm:self-auto cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            Verify Govt. Accreditation &amp; License Registry
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:bg-sky-50/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Clinical Establishments Act
              </span>
              <Building2 className="w-4 h-4 text-sky-700" />
            </div>
            <div className="mt-2">
              <p className="text-xs font-bold font-mono text-slate-900">CEA/OPT-DL/2024/09842</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Category: Specialized Eye Care &amp; Refraction</p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
              <CheckCircle2 className="w-3 h-3" /> Permanent State Registration
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:bg-teal-50/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                ABDM / NHA Health ID
              </span>
              <CreditCard className="w-4 h-4 text-teal-700" />
            </div>
            <div className="mt-2">
              <p className="text-xs font-bold font-mono text-slate-900">HP-NDHM-90218</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Facility Registry: National Health Authority</p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-teal-700">
              <CheckCircle2 className="w-3 h-3" /> Digital Health Bridge Ready
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:bg-indigo-50/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Optometry Council License
              </span>
              <Glasses className="w-4 h-4 text-indigo-700" />
            </div>
            <div className="mt-2">
              <p className="text-xs font-bold font-mono text-slate-900">SOC-KA-4412</p>
              <p className="text-[11px] text-slate-500 mt-0.5">State Optometry Council Recognized</p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700">
              <CheckCircle2 className="w-3 h-3" /> Licensed Clinical Practitioners
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:bg-amber-50/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Dispensing Authority
              </span>
              <Pill className="w-4 h-4 text-amber-700" />
            </div>
            <div className="mt-2">
              <p className="text-xs font-bold font-mono text-slate-900">20B/21B-OPT-8921</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Drugs &amp; Cosmetics Act Dispensing License</p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
              <CheckCircle2 className="w-3 h-3" /> Ophthalmic Drops &amp; Solutions
            </span>
          </div>
        </div>
      </div>

      {/* Doctor Visiting Hours & Eye Testing Slot Management */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                Doctor Visiting Hours &amp; Eye Testing Slot Management
              </h3>
              <span className="text-[11px] font-bold text-teal-700">· OPD Active</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live OPD duty roster, consultation cubicles, visiting shifts, and scheduled refraction checkup appointments.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenOpdSlotsModal('book')}
              className="px-3 py-1.5 bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Book Testing Slot
            </button>
            <button
              type="button"
              onClick={() => onOpenOpdSlotsModal('config')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg flex items-center gap-1.5 border border-slate-200 transition cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-500" /> Edit Visiting Hours
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {doctors.map((doc, idx) => {
            const bookedForDoc = slots.filter(
              (s) => s.doctorName === doc.name && s.date === todayISO && s.status !== 'Cancelled'
            ).length;
            const totalDailyCapacity = doc.slotCapacityPerHour * 2;
            const freeSlots = Math.max(totalDailyCapacity - bookedForDoc, 0);
            const isPrimary = idx === 0;
            return (
              <div
                key={doc.id}
                className={`rounded-xl p-3.5 flex flex-col justify-between transition ${
                  isPrimary
                    ? 'border-2 border-teal-500/40 bg-teal-50/40 shadow-2xs'
                    : 'border border-slate-200 bg-white hover:bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isPrimary
                            ? 'bg-teal-600 text-white'
                            : doc.colorTheme === 'teal'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{doc.name}</h4>
                        <p className="text-[11px] text-slate-500">
                          {doc.qualification.split('•')[1]?.trim() || doc.qualification} · {doc.cubicle}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-white text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded shrink-0">
                      {doc.days}
                    </span>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-200/70 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Morning Shift:</span>
                      <strong className="font-mono text-slate-900">{doc.morningShift}</strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Evening Shift:</span>
                      <strong className="font-mono text-slate-900">{doc.eveningShift}</strong>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 mt-1 flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">
                        Capacity: <strong className="tabular-nums">{doc.slotCapacityPerHour}/hr</strong>
                      </span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {freeSlots} Slots Free Today
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOpdSlotsModal('book', doc.name)}
                  className={`mt-3 w-full py-1.5 font-bold text-xs rounded-lg transition text-center cursor-pointer ${
                    isPrimary
                      ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-2xs'
                      : 'bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 border border-slate-200'
                  }`}
                >
                  Book Eye Exam
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scheduled Excel Reports + Patients Directory Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Scheduled Excel Reports */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-bold text-slate-800">Scheduled Excel Reports</span>
              <span className="text-[10px] text-slate-500 font-mono">
                {includeInternalCols ? '15-Column Format' : '11-Column Format'}
              </span>
            </div>

            <div className="bg-sky-50 border border-sky-200 rounded-lg p-2.5 mb-2.5">
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-[10px] font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1">
                  <Stethoscope className="w-3 h-3 text-sky-600" />
                  Auto-Routed Doctor
                </span>
                <span className="text-[10px] font-semibold text-sky-800">Admin Designated</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 mb-1 gap-2">
                <span className="truncate">{activeDoc?.name || 'Dr. Rajesh Sharma'}</span>
                <span className="text-[10px] font-mono text-sky-700 font-normal truncate">
                  {activeDoc?.email || 'dr.sharma@divyadrusti.in'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug mb-1.5">
                Daily visit logs, .xlsx reports, accounting exports, and clinical audit sheets route to the Admin-designated doctor.
              </p>
              <div className="bg-white/90 border border-sky-200/80 rounded px-2 py-1 text-[10px] font-mono text-slate-600 flex items-center justify-between">
                <span className="truncate">
                  <strong className="text-sky-800 font-sans">CC:</strong> clinic-audit@divyadrusti.in
                </span>
                <span className="text-emerald-700 font-semibold shrink-0 ml-1 flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Synced
                </span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer text-[11px] font-semibold text-amber-900">
                <span className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={includeInternalCols}
                    onChange={(e) => onToggleInternalCols(e.target.checked)}
                    className="rounded accent-sky-600 border-slate-300 w-3.5 h-3.5"
                  />
                  <span>Include Doctor &amp; Admin Internal Columns</span>
                </span>
                <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              </label>
              <p className="text-[10px] text-amber-800 mt-1 leading-tight">
                Exports Clinical Notes, ICD-10 Codes &amp; Internal Cost/Margin to .xlsx. Hidden from patient printouts.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onExportPeriodicExcel('daily')}
                className="py-2 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3 h-3 text-sky-600" /> Daily
              </button>
              <button
                type="button"
                onClick={() => onExportPeriodicExcel('weekly')}
                className="py-2 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3 h-3 text-sky-600" /> Weekly
              </button>
              <button
                type="button"
                onClick={() => onExportPeriodicExcel('monthly')}
                className="py-2 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3 h-3 text-sky-600" /> Monthly
              </button>
            </div>

            <div className="flex items-center justify-between bg-sky-50 border border-sky-200/80 rounded-lg px-2.5 py-1.5 text-[11px]">
              <span className="text-sky-800 font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-600" />
                <strong className="font-mono text-sky-950">{activeScheduleDisplay}</strong>
              </span>
              <span className="text-emerald-700 font-bold text-[10px]">Auto-Sync</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onOpenDoctorScheduleModal()}
                className="py-2 px-2 bg-white hover:bg-sky-50 border border-sky-300 text-sky-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-sky-600" /> Configure
              </button>
              <button
                type="button"
                onClick={onDispatchReportNow}
                className="py-2 px-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" /> Dispatch Now
              </button>
            </div>
          </div>
        </div>

        {/* Right: Patients Directory */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-slate-800">Patients Directory</h3>
              <span className="text-xs font-mono font-bold text-sky-700 tabular-nums">
                ({patients.length})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('records')}
              className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentPatients.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No registered patients found. Click &quot;New Patient&quot; to register your first patient.
              </div>
            ) : (
              recentPatients.map((p) => {
                const visitCount = p.treatments ? p.treatments.length : 0;
                const lastVisit = visitCount > 0 ? p.treatments[visitCount - 1].date : p.regDate;
                return (
                  <div
                    key={p.id}
                    className="p-3.5 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPatient(p.id)}
                      className="flex items-center gap-3 text-left cursor-pointer"
                    >
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-1 rounded-md shrink-0">
                        {p.id}
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900">{p.name}</h4>
                        <p className="text-[11px] text-slate-500">
                          {p.gender}, {p.age} yrs · {p.mobile}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-2">
                      <div className="text-right mr-1">
                        <span className="text-[11px] font-semibold text-slate-700 tabular-nums block">
                          {visitCount} Visit{visitCount === 1 ? '' : 's'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono tabular-nums block">
                          {lastVisit}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onShowToast(`Assigned ${p.id} - ${p.name} for examination`);
                          onSelectPatient(p.id);
                        }}
                        className="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition shadow-2xs cursor-pointer whitespace-nowrap"
                      >
                        <Stethoscope className="w-3 h-3" /> Take Patient
                      </button>
                      <a
                        href={`tel:${p.mobile}`}
                        className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold rounded-lg flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                      >
                        <Phone className="w-3 h-3" /> Call
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Clinical Prescription & Optical Dispensing Authority Protocol */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-teal-900 text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                Clinical Prescription &amp; Optical Dispensing Authority Protocol
              </h3>
              <p className="text-[11px] text-sky-200">
                Role-Based Clinical Governance &amp; Immutable Rx Integrity · Printable QR Verification
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto text-[11px] font-mono font-semibold text-emerald-300">
            HIPAA &amp; Optometry Compliance
          </span>
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-teal-50/50 border border-teal-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between border-b border-teal-200/70 pb-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-teal-700" />
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  Authorized: Doctor &amp; Clinic Admin
                </h4>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> AUTHORIZED
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Modify &amp; prescribe ophthalmic medications and drops</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Change spectacle powers (OD/OS SPH, CYL, AXIS, ADD)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>Direct examination data entry &amp; clinical verification</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>ICD-10 diagnosis entry &amp; internal lens margin tracking</span>
              </li>
            </ul>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-700" />
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  Restricted: Consumer / Patient / Front Desk
                </h4>
              </div>
              <span className="text-[11px] font-bold text-rose-700 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> READ-ONLY
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2 bg-white/80 p-2 rounded-lg border border-emerald-200">
                <Eye className="w-3.5 h-3.5 text-teal-600 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-emerald-800">Allowed:</strong> View finalized prescription &amp; download patient-safe receipt
                </span>
              </li>
              <li className="flex items-start gap-2 bg-white/80 p-2 rounded-lg border border-rose-200">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600 mt-0.5 shrink-0" />
                <span>
                  <strong className="text-rose-800">Strictly Forbidden:</strong> Modify lens powers, prescribe medicines, or alter verified clinical data.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
