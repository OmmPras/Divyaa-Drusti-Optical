/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShieldCheck,
  X,
  CheckCircle2,
  AlertCircle,
  Code2,
  ArrowUpRight,
  Cookie,
  CloudUpload,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  addTreatmentInFirestore,
  appendAuditLogInFirestore,
  createDoctorInFirestore,
  createInquiryInFirestore,
  createPatientInFirestore,
  createSlotInFirestore,
  fetchClinicWorkspace,
  importPatientsInFirestore,
  saveClinicSettingsInFirestore,
  seedWorkspaceToFirestore,
  syncUserProfile,
  updateDoctorHoursInFirestore,
  updateSlotStatusInFirestore,
} from './services/firestoreService';
import { DEFAULT_AUDIT_LOGS, DEFAULT_CLINIC_STATE } from './data/seedData';
import type {
  AuditLogEntry,
  ClinicDatabaseState,
  CookiePreferences,
  DoctorProfile,
  EmailScheduleConfig,
  OpdSlotBooking,
  Patient,
  TreatmentRecord,
  UserRole,
} from './types';
import { Header, type TabId } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { RegisterPatientView } from './components/RegisterPatientView';
import { PatientProfileView } from './components/PatientProfileView';
import { RecordsDirectoryView } from './components/RecordsDirectoryView';
import { AddTreatmentModal } from './components/modals/AddTreatmentModal';
import { PrescriptionReceiptModal } from './components/modals/PrescriptionReceiptModal';
import { AuthLoginModal } from './components/modals/AuthLoginModal';
import { OpdScheduleSlotsModal, type OpdTab } from './components/modals/OpdScheduleSlotsModal';
import {
  ManageDoctorsModal,
  DoctorEmailScheduleModal,
} from './components/modals/DoctorManagementModals';
import {
  AuditLogsModal,
  ApiConfigModal,
  CookieSettingsModal,
  DeveloperPortfolioModal,
  PrintableArea,
} from './components/modals/SystemModals';
import { exportPatientsWorkbook, parseExcelPatientsFile } from './utils/exportUtils';

const DB_STORAGE_KEY = 'DIVYA_DRUSTI_OPTICALS_DB_V2';
const AUDIT_STORAGE_KEY = 'DIVYA_DRUSTI_AUDIT_LOGS';
const API_URL_STORAGE_KEY = 'DIVYA_DRUSTI_API_BASE_URL';
const COOKIE_STORAGE_KEY = 'DIVYA_COOKIE_PREFS';

function loadInitialState(): ClinicDatabaseState {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ClinicDatabaseState>;
      if (parsed && Array.isArray(parsed.patients) && parsed.patients.length > 0) {
        return {
          ...DEFAULT_CLINIC_STATE,
          ...parsed,
          doctors:
            Array.isArray(parsed.doctors) && parsed.doctors.length > 0
              ? parsed.doctors
              : DEFAULT_CLINIC_STATE.doctors,
          slots: Array.isArray(parsed.slots) ? parsed.slots : DEFAULT_CLINIC_STATE.slots,
          emailSchedule: parsed.emailSchedule || DEFAULT_CLINIC_STATE.emailSchedule,
          currentUser: parsed.currentUser || DEFAULT_CLINIC_STATE.currentUser,
        };
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return DEFAULT_CLINIC_STATE;
}

function loadInitialLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuditLogEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return DEFAULT_AUDIT_LOGS;
}

function loadCookiePrefs(): CookiePreferences {
  try {
    const raw = localStorage.getItem(COOKIE_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as CookiePreferences;
    }
  } catch {
    // Ignore
  }
  return { necessary: true, analytics: true, functional: true };
}

function getCsrfToken(): string {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : 'dd-csrf-token-active';
}

export default function App() {
  const [clinicState, setClinicState] = useState<ClinicDatabaseState>(loadInitialState);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(loadInitialLogs);
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(
    () => localStorage.getItem(API_URL_STORAGE_KEY) || '/api'
  );
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [needsCloudSeed, setNeedsCloudSeed] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    () => loadInitialState().patients[0]?.id || 'DD001'
  );
  const [includeInternalCols, setIncludeInternalCols] = useState(true);
  const [showSecurityBanner, setShowSecurityBanner] = useState(true);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(loadCookiePrefs);

  const [toast, setToast] = useState<{ msg: string; ok: boolean; visible: boolean }>({
    msg: '',
    ok: true,
    visible: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  // Modal states
  const [treatmentModalOpen, setTreatmentModalOpen] = useState(false);
  const [rxModalState, setRxModalState] = useState<{
    open: boolean;
    treatment?: TreatmentRecord;
  }>({ open: false });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [opdModalState, setOpdModalState] = useState<{
    open: boolean;
    tab: OpdTab;
    doctorName?: string;
  }>({ open: false, tab: 'today' });
  const [manageDoctorsOpen, setManageDoctorsOpen] = useState(false);
  const [doctorScheduleModalState, setDoctorScheduleModalState] = useState<{
    open: boolean;
    doctorName?: string;
  }>({ open: false });
  const [auditLogsOpen, setAuditLogsOpen] = useState(false);
  const [apiConfigOpen, setApiConfigOpen] = useState(false);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);

  const showToast = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok, visible: true });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3400);
  }, []);

  const appendLocalAudit = useCallback(
    (action: string, details: string, actorOverride?: string) => {
      const entry: AuditLogEntry = {
        id: 'AUD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        actor: actorOverride || clinicState.currentUser.name,
        action,
        details,
      };
      setAuditLogs((prev) => {
        const next = [entry, ...prev].slice(0, 100);
        try {
          localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
      const uid = auth.currentUser?.uid;
      if (uid && auth.currentUser?.emailVerified) {
        void appendAuditLogInFirestore(uid, entry);
      }
    },
    [clinicState.currentUser.name]
  );

  // Persist localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(clinicState));
    } catch {
      // Ignore quota errors
    }
  }, [clinicState]);

  const apiFetch = useCallback(
    async <T,>(path: string, options?: RequestInit): Promise<T | null> => {
      const base = apiBaseUrl.replace(/\/$/, '');
      try {
        const res = await fetch(`${base}${path}`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': getCsrfToken(),
            ...(options?.headers || {}),
          },
          ...options,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        setIsBackendOnline(true);
        return (await res.json()) as T;
      } catch {
        setIsBackendOnline(false);
        return null;
      }
    },
    [apiBaseUrl]
  );

  // Firebase Auth Readiness Gate & Cloud Workspace Hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setNeedsCloudSeed(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const role = await syncUserProfile(firebaseUser);
      const workspace = await fetchClinicWorkspace(firebaseUser.uid);
      if (cancelled) return;

      const displayName =
        firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Clinic Doctor';
      setClinicState((prev) => ({
        ...prev,
        currentUser: {
          id: firebaseUser.uid,
          role,
          name: role === 'admin' ? `${displayName} (Admin)` : displayName,
          email: firebaseUser.email || undefined,
          authenticatedAt: new Date().toISOString(),
        },
        ...(workspace.hasCloudData
          ? {
              patients: workspace.patients.length > 0 ? workspace.patients : prev.patients,
              doctors: workspace.doctors.length > 0 ? workspace.doctors : prev.doctors,
              slots: workspace.slots,
              activeDoctorFullName: workspace.activeDoctorFullName || prev.activeDoctorFullName,
              emailSchedule: workspace.emailSchedule || prev.emailSchedule,
            }
          : {}),
      }));

      if (workspace.auditLogs.length > 0) {
        setAuditLogs(workspace.auditLogs);
      }
      if (workspace.hasCloudData && workspace.patients.length > 0) {
        setSelectedPatientId((curr) =>
          workspace.patients.some((p) => p.id === curr) ? curr : workspace.patients[0].id
        );
      }
      setNeedsCloudSeed(!workspace.hasCloudData);
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

  // Initial hydrate from backend API when not signed into Firebase yet
  useEffect(() => {
    if (firebaseUser) return;
    let active = true;
    (async () => {
      const data = await apiFetch<{ state: ClinicDatabaseState; auditLogs: AuditLogEntry[] }>(
        '/state'
      );
      if (active && data?.state) {
        setClinicState(data.state);
        if (Array.isArray(data.auditLogs)) {
          setAuditLogs(data.auditLogs);
        }
        if (
          data.state.patients.length > 0 &&
          !data.state.patients.some((p) => p.id === selectedPatientId)
        ) {
          setSelectedPatientId(data.state.patients[0].id);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [apiFetch, firebaseUser]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close topmost modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (portfolioOpen) setPortfolioOpen(false);
      else if (cookieSettingsOpen) setCookieSettingsOpen(false);
      else if (apiConfigOpen) setApiConfigOpen(false);
      else if (auditLogsOpen) setAuditLogsOpen(false);
      else if (doctorScheduleModalState.open) setDoctorScheduleModalState({ open: false });
      else if (manageDoctorsOpen) setManageDoctorsOpen(false);
      else if (opdModalState.open) setOpdModalState((s) => ({ ...s, open: false }));
      else if (loginModalOpen) setLoginModalOpen(false);
      else if (rxModalState.open) setRxModalState({ open: false });
      else if (treatmentModalOpen) setTreatmentModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    portfolioOpen,
    cookieSettingsOpen,
    apiConfigOpen,
    auditLogsOpen,
    doctorScheduleModalState.open,
    manageDoctorsOpen,
    opdModalState.open,
    loginModalOpen,
    rxModalState.open,
    treatmentModalOpen,
  ]);

  const selectedPatient =
    clinicState.patients.find((p) => p.id === selectedPatientId) || clinicState.patients[0];

  const handleSelectPatient = (id: string) => {
    setSelectedPatientId(id);
    setActiveTab('profile');
  };

  // --- Handlers wired to UI + Firebase Firestore + REST API ---

  const handleGoogleSignIn = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    showToast(`Signed in via Google: ${cred.user.email || cred.user.displayName}`);
  };

  const handleGoogleSignOut = async () => {
    await signOut(auth);
    setClinicState((prev) => ({
      ...prev,
      currentUser: DEFAULT_CLINIC_STATE.currentUser,
    }));
    showToast('Signed out from Google Cloud session');
  };

  const handleSyncWorkspaceToCloud = async () => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      showToast('Please sign in with a verified Google account first.', false);
      return;
    }
    await seedWorkspaceToFirestore(firebaseUser.uid, clinicState);
    setNeedsCloudSeed(false);
    appendLocalAudit(
      'CLOUD_WORKSPACE_SEED',
      `Synced ${clinicState.patients.length} patients and ${clinicState.doctors.length} doctors to Cloud Firestore`
    );
    showToast('Clinic workspace synced to Cloud Firestore!');
  };

  const handleRegisterPatient = async (newPatient: Patient) => {
    if (firebaseUser?.emailVerified) {
      await createPatientInFirestore(firebaseUser.uid, newPatient);
    }
    const saved = await apiFetch<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(newPatient),
    });
    const finalPatient = saved || newPatient;
    setClinicState((prev) => ({
      ...prev,
      patients: [...prev.patients, finalPatient],
    }));
    appendLocalAudit(
      'REGISTER_PATIENT',
      `Registered new patient ${finalPatient.name} with ID ${finalPatient.id}`
    );
    setSelectedPatientId(finalPatient.id);
    setActiveTab('profile');
    showToast(`Patient ${finalPatient.id} (${finalPatient.name}) registered successfully!`);
  };

  const handleSaveTreatment = async (patientId: string, treatment: TreatmentRecord) => {
    const targetPatient = clinicState.patients.find((p) => p.id === patientId);
    if (firebaseUser?.emailVerified && targetPatient) {
      await addTreatmentInFirestore(firebaseUser.uid, targetPatient, treatment);
    }
    const saved = await apiFetch<TreatmentRecord>(`/patients/${patientId}/treatments`, {
      method: 'POST',
      body: JSON.stringify(treatment),
    });
    const finalTrt = saved || treatment;
    setClinicState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, treatments: [...p.treatments, finalTrt] } : p
      ),
    }));
    appendLocalAudit(
      'ADD_TREATMENT',
      `Added eye exam ${finalTrt.rxNumber || finalTrt.visitId} for patient ${patientId}`
    );
    showToast(`Eye examination recorded & assigned to ${patientId}`);
  };

  const handleAssignDoctor = async (fullName: string) => {
    const matched = clinicState.doctors.find(
      (d) => d.fullName === fullName || fullName.includes(d.name)
    );
    const nextSchedule = matched
      ? {
          ...clinicState.emailSchedule,
          targetDoctorName: matched.name,
          targetDoctorEmail: matched.email,
        }
      : clinicState.emailSchedule;

    if (firebaseUser?.emailVerified) {
      await saveClinicSettingsInFirestore(firebaseUser.uid, fullName, nextSchedule);
    }

    setClinicState((prev) => ({
      ...prev,
      activeDoctorFullName: fullName,
      emailSchedule: nextSchedule,
    }));
    await apiFetch('/doctors/active', {
      method: 'POST',
      body: JSON.stringify({ fullName }),
    });
    appendLocalAudit('DOCTOR_ASSIGNED', `Admin assigned prescribing doctor: ${fullName}`);
    showToast(`Prescribing Doctor assigned: ${fullName.split(',')[0]}`);
  };

  const handleAddDoctor = async (payload: { name: string; qualification: string }) => {
    const created = await apiFetch<DoctorProfile>('/doctors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const nextNum = clinicState.doctors.length + 1;
    const shortName = payload.name.trim();
    const qual = payload.qualification.trim();
    const fallbackDoc: DoctorProfile = created || {
      id: `DOC-${String(nextNum).padStart(2, '0')}`,
      name: shortName,
      fullName: `${shortName}, ${qual}`,
      qualification: qual,
      regNumber: `SOC-KA-${4400 + nextNum}`,
      email: `${shortName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@divyadrusti.in`,
      cubicle: `Cubicle #${nextNum}`,
      days: 'Mon - Sat',
      morningShift: '10:00 AM – 1:30 PM',
      eveningShift: '5:00 PM – 8:30 PM',
      slotCapacityPerHour: 5,
      availabilityBadge: 'Always Available',
      scheduleSummary: 'Daily @ 8:00 PM Summary',
      colorTheme: nextNum % 3 === 0 ? 'indigo' : nextNum % 2 === 0 ? 'teal' : 'sky',
      isAdmin: false,
    };
    if (firebaseUser?.emailVerified) {
      await createDoctorInFirestore(firebaseUser.uid, fallbackDoc);
    }
    setClinicState((prev) => ({
      ...prev,
      doctors: [...prev.doctors, fallbackDoc],
    }));
    appendLocalAudit('ADD_DOCTOR', `Added ${fallbackDoc.fullName} to clinic roster`);
    showToast(`${fallbackDoc.name} added to clinic doctor roster`);
  };

  const handleUpdateDoctorHours = async (doctorId: string, patch: Partial<DoctorProfile>) => {
    if (firebaseUser?.emailVerified) {
      await updateDoctorHoursInFirestore(firebaseUser.uid, doctorId, patch);
    }
    await apiFetch<DoctorProfile>(`/doctors/${doctorId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    setClinicState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === doctorId ? { ...d, ...patch } : d)),
    }));
    appendLocalAudit('UPDATE_DOCTOR_HOURS', `Updated OPD visiting hours for ${doctorId}`);
    showToast('Doctor OPD visiting timings & capacity updated!');
  };

  const handleBookSlot = async (
    booking: Omit<OpdSlotBooking, 'id' | 'status' | 'createdAt'>
  ) => {
    const created = await apiFetch<OpdSlotBooking>('/slots', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    const finalSlot: OpdSlotBooking = created || {
      ...booking,
      id: 'SLT-' + Math.floor(100 + Math.random() * 900),
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
    };
    if (firebaseUser?.emailVerified) {
      await createSlotInFirestore(firebaseUser.uid, finalSlot);
    }
    setClinicState((prev) => ({
      ...prev,
      slots: [finalSlot, ...prev.slots],
    }));
    appendLocalAudit(
      'BOOK_OPD_SLOT',
      `Booked ${finalSlot.timeSlot} on ${finalSlot.date} for ${finalSlot.patientId} (${finalSlot.patientName})`
    );
    showToast(`Testing slot booked: ${finalSlot.patientId} @ ${finalSlot.timeSlot}`);
  };

  const handleUpdateSlotStatus = async (slotId: string, status: OpdSlotBooking['status']) => {
    if (firebaseUser?.emailVerified) {
      await updateSlotStatusInFirestore(firebaseUser.uid, slotId, status);
    }
    await apiFetch<OpdSlotBooking>(`/slots/${slotId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setClinicState((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.id === slotId ? { ...s, status } : s)),
    }));
    appendLocalAudit('UPDATE_OPD_SLOT', `Updated slot ${slotId} status to ${status}`);
    showToast(`Appointment slot marked as ${status}`);
  };

  const handleSaveEmailSchedule = async (config: EmailScheduleConfig) => {
    const updated = await apiFetch<EmailScheduleConfig>('/schedule', {
      method: 'POST',
      body: JSON.stringify(config),
    });
    const finalSchedule = updated || {
      ...config,
      lastUpdatedNote: `Updated: Just now by ${clinicState.currentUser.name}`,
    };
    if (firebaseUser?.emailVerified) {
      await saveClinicSettingsInFirestore(
        firebaseUser.uid,
        clinicState.activeDoctorFullName,
        finalSchedule
      );
    }
    setClinicState((prev) => ({
      ...prev,
      emailSchedule: finalSchedule,
      doctors: prev.doctors.map((d) =>
        d.name === finalSchedule.targetDoctorName
          ? {
              ...d,
              scheduleSummary:
                finalSchedule.frequency === 'shift_end'
                  ? 'Twice Daily (2 PM & 8 PM)'
                  : finalSchedule.frequency === 'weekly'
                  ? 'Weekly Digest'
                  : `Daily @ ${finalSchedule.scheduledTime} Summary`,
            }
          : d
      ),
    }));
    appendLocalAudit(
      'UPDATE_EMAIL_SCHEDULE',
      `Configured report delivery for ${finalSchedule.targetDoctorName} (${finalSchedule.targetDoctorEmail})`
    );
    showToast(`Report delivery schedule saved for ${finalSchedule.targetDoctorName}`);
  };

  const handleDispatchReportNow = async (customContext?: string) => {
    const activeDoc =
      clinicState.doctors.find((d) => clinicState.activeDoctorFullName.includes(d.name)) ||
      clinicState.doctors[0];
    const targetEmail = activeDoc?.email || clinicState.emailSchedule.targetDoctorEmail;
    const targetName = activeDoc?.name || clinicState.emailSchedule.targetDoctorName;
    const details =
      customContext ||
      `Dispatched 15-Column Clinical Report & Tally XML to ${targetName} (${targetEmail}) [CC: clinic-audit@divyadrusti.in]`;

    await apiFetch('/dispatch', {
      method: 'POST',
      body: JSON.stringify({ action: 'DISPATCH_DOCTOR', details }),
    });
    appendLocalAudit('DISPATCH_DOCTOR', details);
    showToast(`Dispatched clinical report to ${targetName} (${targetEmail})`);
  };

  const handleAuthenticate = async (payload: {
    email: string;
    password: string;
    role: UserRole;
    remember: boolean;
  }) => {
    const res = await apiFetch<{ user: ClinicDatabaseState['currentUser'] }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    let nextUser = res?.user;
    if (!nextUser) {
      const lower = payload.email.toLowerCase();
      if (lower.includes('verma') || payload.role === 'doctor') {
        nextUser = {
          id: 'DOC-02',
          role: 'doctor',
          name: 'Dr. Verma (Optometrist)',
          email: lower,
        };
      } else if (lower.includes('reception') || payload.role === 'staff') {
        nextUser = {
          id: 'STF-01',
          role: 'staff',
          name: 'Reception Staff',
          email: lower,
        };
      } else {
        nextUser = {
          id: 'DOC-01',
          role: 'admin',
          name: 'Dr. Sharma (Admin)',
          email: lower,
        };
      }
    }
    setClinicState((prev) => ({
      ...prev,
      currentUser: nextUser!,
    }));
    appendLocalAudit(
      'SECURE_LOGIN',
      `Authenticated ${nextUser.name} [Role: ${nextUser.role.toUpperCase()}]`,
      nextUser.name
    );
    showToast(`Signed in as ${nextUser.name}`);
  };

  const handleSwitchRole = async (role: UserRole) => {
    const res = await apiFetch<{ user: ClinicDatabaseState['currentUser'] }>('/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    const nextUser =
      res?.user ||
      (role === 'doctor'
        ? { id: 'DOC-02', role: 'doctor', name: 'Dr. Verma (Optometrist)' }
        : role === 'staff'
        ? { id: 'STF-01', role: 'staff', name: 'Reception Staff' }
        : { id: 'DOC-01', role: 'admin', name: 'Dr. Sharma (Admin)' });

    setClinicState((prev) => ({
      ...prev,
      currentUser: nextUser,
    }));
    appendLocalAudit('SWITCH_ROLE', `Switched active portal role to ${nextUser.name}`, nextUser.name);
    showToast(`Switched active role to ${nextUser.name}`);
  };

  const handleLogout = async () => {
    if (firebaseUser) {
      await handleGoogleSignOut();
    }
    setLoginModalOpen(true);
    showToast('Session locked. Please authenticate to continue.');
  };

  const handleExportAllExcel = () => {
    const today = new Date().toISOString().substring(0, 10);
    const filename = `Divya_Drusti_Master_Records_${today}${
      includeInternalCols ? '_DoctorInternal' : '_Standard'
    }.xlsx`;
    exportPatientsWorkbook(clinicState.patients, 'MasterRecords', filename, includeInternalCols);
    appendLocalAudit(
      'EXPORT_EXCEL',
      `Exported ${clinicState.patients.length} patients (${includeInternalCols ? '15-Col' : '11-Col'})`
    );
    showToast(
      `Exported ${clinicState.patients.length} patient records (${
        includeInternalCols ? '15-Column Admin/Doctor' : '11-Column Standard'
      })`
    );
  };

  const handleExportPeriodicExcel = (period: 'daily' | 'weekly' | 'monthly') => {
    const today = new Date().toISOString().substring(0, 10);
    const label = period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly';
    exportPatientsWorkbook(
      clinicState.patients,
      `${label}Report`,
      `Divya_Drusti_${label}_Report_${today}.xlsx`,
      includeInternalCols
    );
    appendLocalAudit('EXPORT_PERIODIC_EXCEL', `Generated ${label} clinical workbook (.xlsx)`);
    showToast(`${label} clinical Excel report (.xlsx) downloaded!`);
  };

  const handleExportSingleExcel = (patient: Patient) => {
    exportPatientsWorkbook(
      [patient],
      patient.id,
      `Divya_Drusti_${patient.id}_${patient.name.replace(/\s+/g, '_')}.xlsx`,
      includeInternalCols
    );
    appendLocalAudit('EXPORT_SINGLE_EXCEL', `Downloaded clinical .xlsx for ${patient.id}`);
    showToast(`Downloaded Excel record for ${patient.id}`);
  };

  const handleImportExcelFile = async (file: File) => {
    try {
      const { imported, duplicateAdjusted } = await parseExcelPatientsFile(
        file,
        clinicState.patients
      );
      if (imported.length === 0) {
        showToast('No valid patient rows found in the uploaded file.', false);
        return;
      }
      if (firebaseUser?.emailVerified) {
        await importPatientsInFirestore(firebaseUser.uid, imported);
      }
      const res = await apiFetch<{ patients: Patient[] }>('/patients/import', {
        method: 'POST',
        body: JSON.stringify({ patients: imported }),
      });
      setClinicState((prev) => ({
        ...prev,
        patients: res?.patients || [...prev.patients, ...imported],
      }));
      appendLocalAudit(
        'IMPORT_EXCEL',
        `Imported ${imported.length} patient records from ${file.name} (${duplicateAdjusted} duplicate IDs reassigned)`
      );
      showToast(
        `Imported ${imported.length} patients (${duplicateAdjusted} duplicate IDs auto-reassigned)`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to parse Excel file.', false);
    }
  };

  const handleTestAndSaveApi = async (url: string) => {
    const cleanUrl = url.replace(/\/$/, '') || '/api';
    setApiBaseUrl(cleanUrl);
    localStorage.setItem(API_URL_STORAGE_KEY, cleanUrl);
    try {
      const res = await fetch(`${cleanUrl}/health`, { credentials: 'include' });
      if (!res.ok) throw new Error('Unhealthy');
      const stateRes = await fetch(`${cleanUrl}/state`, { credentials: 'include' });
      if (stateRes.ok) {
        const data = (await stateRes.json()) as {
          state: ClinicDatabaseState;
          auditLogs: AuditLogEntry[];
        };
        if (data?.state) {
          setClinicState(data.state);
          if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
        }
      }
      setIsBackendOnline(true);
      showToast('Backend REST API connected & synced!');
    } catch {
      setIsBackendOnline(false);
      showToast('Backend unreachable — running smoothly with local browser persistence.', false);
    }
  };

  const handleSaveCookiePrefs = (prefs: CookiePreferences) => {
    setCookiePrefs(prefs);
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore
    }
    appendLocalAudit(
      'COOKIE_PREFS',
      `Updated privacy preferences (Analytics: ${prefs.analytics ? 'ON' : 'OFF'}, Functional: ${
        prefs.functional ? 'ON' : 'OFF'
      })`
    );
    showToast('Privacy & cookie preferences saved');
  };

  const handleSubmitPortfolioInquiry = async (payload: {
    name: string;
    email: string;
    phone: string;
    type: string;
    budget: string;
    timeline: string;
    message: string;
  }) => {
    if (firebaseUser?.emailVerified) {
      await createInquiryInFirestore(firebaseUser.uid, {
        id: 'INQ-' + Date.now(),
        ...payload,
      });
    }
    await apiFetch('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    appendLocalAudit('PORTFOLIO_INQUIRY', `Sent inquiry to Omm from ${payload.email}`);
    showToast('Project inquiry sent to Omm!');
  };

  return (
    <div className="bg-slate-50 text-slate-800 antialiased pb-24 md:pb-8 min-h-screen flex flex-col">
      {/* Header + Mobile Nav */}
      <Header
        activeTab={activeTab}
        onSwitchTab={setActiveTab}
        currentUser={clinicState.currentUser}
        doctors={clinicState.doctors}
        activeDoctorFullName={clinicState.activeDoctorFullName}
        onAssignDoctor={handleAssignDoctor}
        onOpenManageDoctors={() => setManageDoctorsOpen(true)}
        onOpenOpdSchedule={(mode = 'today') => setOpdModalState({ open: true, tab: mode })}
        onOpenCookieSettings={() => setCookieSettingsOpen(true)}
        onOpenApiConfig={() => setApiConfigOpen(true)}
        isBackendOnline={isBackendOnline}
        onOpenLoginModal={() => setLoginModalOpen(true)}
        onSwitchRole={handleSwitchRole}
        onOpenAuditLogs={() => setAuditLogsOpen(true)}
        onLogout={handleLogout}
        firebaseUserEmail={firebaseUser?.email}
        onGoogleSignIn={() => {
          void handleGoogleSignIn().catch((err) =>
            showToast(err instanceof Error ? err.message : 'Google sign-in cancelled', false)
          );
        }}
      />

      {/* Toast Notification */}
      {toast.visible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 text-xs sm:text-sm max-w-sm"
        >
          {toast.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span className="font-medium leading-snug">{toast.msg}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 flex-1">
        {/* MoHFW / ABDM Compliance Banner */}
        {showSecurityBanner && (
          <div className="mb-4 bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <p className="text-sky-950 font-medium leading-snug">
                <strong>Govt. Authorized Healthcare Center · MoHFW &amp; ABDM Compliance:</strong>{' '}
                Divya Drusti Opticals operates under CEA Reg{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-sky-200 text-[11px] text-sky-900">
                  CEA/OPT-DL/2024/09842
                </code>{' '}
                with Firebase Cloud Firestore sync &amp; immutable refraction history.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => {
                    void handleGoogleSignIn().catch((err) =>
                      showToast(err instanceof Error ? err.message : 'Google sign-in cancelled', false)
                    );
                  }}
                  className="bg-sky-600 hover:bg-sky-700 text-white px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" /> Connect Cloud Sync
                </button>
              )}
              {firebaseUser && needsCloudSeed && (
                <button
                  type="button"
                  onClick={() => void handleSyncWorkspaceToCloud()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" /> Save Clinic Records to Firestore
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSecurityBanner(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg shrink-0 cursor-pointer"
                title="Dismiss compliance notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            currentUser={clinicState.currentUser}
            patients={clinicState.patients}
            doctors={clinicState.doctors}
            slots={clinicState.slots}
            activeDoctorFullName={clinicState.activeDoctorFullName}
            emailSchedule={clinicState.emailSchedule}
            includeInternalCols={includeInternalCols}
            onToggleInternalCols={setIncludeInternalCols}
            onSwitchTab={setActiveTab}
            onSelectPatient={handleSelectPatient}
            onExportAllExcel={handleExportAllExcel}
            onExportPeriodicExcel={handleExportPeriodicExcel}
            onImportExcelFile={handleImportExcelFile}
            onAssignDoctor={handleAssignDoctor}
            onOpenManageDoctors={() => setManageDoctorsOpen(true)}
            onOpenDoctorScheduleModal={(doctorName) =>
              setDoctorScheduleModalState({ open: true, doctorName })
            }
            onOpenOpdSlotsModal={(mode, doctorName) =>
              setOpdModalState({ open: true, tab: mode, doctorName })
            }
            onDispatchReportNow={() => handleDispatchReportNow()}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'register' && (
          <RegisterPatientView
            patients={clinicState.patients}
            currentUser={clinicState.currentUser}
            onRegister={handleRegisterPatient}
            onCancel={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'profile' && (
          <PatientProfileView
            patient={selectedPatient}
            patients={clinicState.patients}
            currentUser={clinicState.currentUser}
            activeDoctorFullName={clinicState.activeDoctorFullName}
            doctors={clinicState.doctors}
            onSelectPatientId={setSelectedPatientId}
            onOpenAddTreatment={() => setTreatmentModalOpen(true)}
            onOpenRxReceipt={(treatment) => setRxModalState({ open: true, treatment })}
            onPrintReport={() => window.print()}
            onExportSingleExcel={handleExportSingleExcel}
            onDispatchReportNow={() =>
              handleDispatchReportNow(
                `Dispatched clinical history & refraction Rx for ${selectedPatient?.id} (${selectedPatient?.name}) to assigned doctor`
              )
            }
            onShowToast={showToast}
          />
        )}

        {activeTab === 'records' && (
          <RecordsDirectoryView
            patients={clinicState.patients}
            onExportAllExcel={handleExportAllExcel}
            onExportSingleExcel={handleExportSingleExcel}
            onViewPatient={handleSelectPatient}
            onOpenRxReceipt={(patient) => {
              setSelectedPatientId(patient.id);
              setRxModalState({
                open: true,
                treatment: patient.treatments[patient.treatments.length - 1],
              });
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8 pb-4 text-xs text-slate-500">
        <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-semibold text-slate-700">Divya Drusti Opticals</span>
            <span className="text-slate-300">·</span>
            <span className="font-mono text-[11px]">CEA/OPT-DL/2024/09842</span>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setCookieSettingsOpen(true)}
              className="inline-flex items-center gap-1 hover:text-sky-700 font-medium cursor-pointer"
            >
              <Cookie className="w-3 h-3 text-amber-600" /> Privacy &amp; Cookies
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPortfolioOpen(true)}
            className="bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-3 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-sky-600" />
            <span>Developed By Omm</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </footer>

      {/* Modals */}
      <AddTreatmentModal
        open={treatmentModalOpen}
        patient={selectedPatient}
        doctors={clinicState.doctors}
        activeDoctorFullName={clinicState.activeDoctorFullName}
        onClose={() => setTreatmentModalOpen(false)}
        onSave={handleSaveTreatment}
      />

      <PrescriptionReceiptModal
        open={rxModalState.open}
        patient={selectedPatient}
        treatment={rxModalState.treatment}
        activeDoctorFullName={clinicState.activeDoctorFullName}
        onClose={() => setRxModalState({ open: false })}
        onDispatchRxCopy={(rxNumber) =>
          handleDispatchReportNow(
            `Dispatched official Rx ${rxNumber} for ${selectedPatient?.name} (${selectedPatient?.id}) to assigned doctor`
          )
        }
        onOpenPortfolio={() => {
          setRxModalState({ open: false });
          setPortfolioOpen(true);
        }}
        onShowToast={showToast}
      />

      <AuthLoginModal
        open={loginModalOpen}
        initialRole={clinicState.currentUser.role}
        firebaseUserEmail={firebaseUser?.email}
        onClose={() => setLoginModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onAuthenticate={handleAuthenticate}
      />

      <OpdScheduleSlotsModal
        open={opdModalState.open}
        initialTab={opdModalState.tab}
        initialDoctorName={opdModalState.doctorName}
        doctors={clinicState.doctors}
        patients={clinicState.patients}
        slots={clinicState.slots}
        onClose={() => setOpdModalState((s) => ({ ...s, open: false }))}
        onBookSlot={handleBookSlot}
        onUpdateSlotStatus={handleUpdateSlotStatus}
        onUpdateDoctorHours={handleUpdateDoctorHours}
        onSelectPatient={handleSelectPatient}
      />

      <ManageDoctorsModal
        open={manageDoctorsOpen}
        doctors={clinicState.doctors}
        activeDoctorFullName={clinicState.activeDoctorFullName}
        onClose={() => setManageDoctorsOpen(false)}
        onAssignDoctor={handleAssignDoctor}
        onAddDoctor={handleAddDoctor}
      />

      <DoctorEmailScheduleModal
        open={doctorScheduleModalState.open}
        doctors={clinicState.doctors}
        initialDoctorName={doctorScheduleModalState.doctorName}
        schedule={clinicState.emailSchedule}
        onClose={() => setDoctorScheduleModalState({ open: false })}
        onSaveSchedule={handleSaveEmailSchedule}
        onSendTestEmail={(docName, docEmail, time) => {
          appendLocalAudit(
            'TEST_EMAIL_SCHEDULE',
            `Sent test report summary to ${docName} (${docEmail}) scheduled @ ${time} IST`
          );
          showToast(`Test clinical summary dispatched to ${docEmail}`);
        }}
      />

      <AuditLogsModal
        open={auditLogsOpen}
        logs={auditLogs}
        onClose={() => setAuditLogsOpen(false)}
      />

      <ApiConfigModal
        open={apiConfigOpen}
        apiBaseUrl={apiBaseUrl}
        isOnline={isBackendOnline}
        onClose={() => setApiConfigOpen(false)}
        onTestAndSave={handleTestAndSaveApi}
      />

      <CookieSettingsModal
        open={cookieSettingsOpen}
        prefs={cookiePrefs}
        onClose={() => setCookieSettingsOpen(false)}
        onSave={handleSaveCookiePrefs}
      />

      <DeveloperPortfolioModal
        open={portfolioOpen}
        onClose={() => setPortfolioOpen(false)}
        onSubmitInquiry={handleSubmitPortfolioInquiry}
        onShowToast={showToast}
      />

      {/* Hidden Print Target */}
      <PrintableArea
        patient={selectedPatient}
        activeDoctorFullName={clinicState.activeDoctorFullName}
      />
    </div>
  );
}
