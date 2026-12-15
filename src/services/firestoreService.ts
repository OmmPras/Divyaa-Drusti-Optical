import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_CLINIC_STATE } from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AuditLogEntry,
  ClinicDatabaseState,
  DoctorProfile,
  EmailScheduleConfig,
  OpdSlotBooking,
  Patient,
  TreatmentRecord,
  UserRole,
} from '../types';

const BOOTSTRAP_ADMIN_EMAIL = 'ommprasadn588@gmail.com';

function clamp(val: string | undefined | null, maxLen: number): string {
  const s = (val ?? '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function cleanId(val: string | undefined | null, fallback: string, maxLen = 64): string {
  const cleaned = (val ?? '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function patientDocKey(uid: string, patientId: string): string {
  return cleanId(`${uid}_${patientId}`, `${uid}_DD001`, 128);
}

export function doctorDocKey(uid: string, doctorId: string): string {
  return cleanId(`${uid}_${doctorId}`, `${uid}_DOC01`, 128);
}

export function slotDocKey(uid: string, slotId: string): string {
  return cleanId(`${uid}_${slotId}`, `${uid}_SLT01`, 128);
}

export function formatEyeMap(eye?: TreatmentRecord['od']) {
  return {
    sph: clamp(eye?.sph || '-', 24),
    cyl: clamp(eye?.cyl || '-', 24),
    axis: clamp(eye?.axis || '-', 24),
    add: clamp(eye?.add || '-', 24),
    va: clamp(eye?.va || '6/6', 32),
  };
}

export function formatEmailSchedule(cfg: EmailScheduleConfig): EmailScheduleConfig {
  return {
    targetDoctorName: clamp(cfg.targetDoctorName || 'Dr. Rajesh Sharma', 120),
    targetDoctorEmail: clamp(cfg.targetDoctorEmail || 'dr.sharma@divyadrusti.in', 200),
    ccAdmin: Boolean(cfg.ccAdmin),
    frequency: cfg.frequency || 'daily_evening',
    scheduledTime: clamp(cfg.scheduledTime || '20:00', 16),
    triggerCondition: cfg.triggerCondition || 'only_active',
    attachExcelLogs: Boolean(cfg.attachExcelLogs),
    attachPrescriptionsPdf: Boolean(cfg.attachPrescriptionsPdf),
    attachRevenueTallyXml: Boolean(cfg.attachRevenueTallyXml),
    attachDoctorShareSummary: Boolean(cfg.attachDoctorShareSummary),
    lastUpdatedNote: clamp(cfg.lastUpdatedNote || 'Synced with Cloud Firestore', 200),
  };
}

export async function syncUserProfile(user: User): Promise<UserRole> {
  const uid = cleanId(user.uid, 'user', 128);
  const isBootstrapAdmin =
    Boolean(user.emailVerified) &&
    (user.email || '').toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let role: UserRole = isBootstrapAdmin ? 'admin' : 'doctor';

  try {
    const existingSnap = await getDoc(doc(db, 'users', uid));
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (existingData.role === 'admin' || existingData.role === 'doctor' || existingData.role === 'staff') {
        role = isBootstrapAdmin ? 'admin' : existingData.role;
      }
      return role;
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), {
      uid,
      displayName: clamp(user.displayName || user.email?.split('@')[0] || 'Clinic Doctor', 120),
      role,
      photoUrl: clamp(user.photoURL || '', 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: clamp(user.email || `${uid}@divyadrusti.in`, 200),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return role;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${userPath} & ${privatePath}`);
  }
}

export async function fetchClinicWorkspace(uid: string): Promise<{
  hasCloudData: boolean;
  patients: Patient[];
  doctors: DoctorProfile[];
  slots: OpdSlotBooking[];
  activeDoctorFullName?: string;
  emailSchedule?: EmailScheduleConfig;
  auditLogs: AuditLogEntry[];
}> {
  const cleanUid = cleanId(uid, 'user', 128);

  let settingsSnap;
  try {
    settingsSnap = await getDoc(doc(db, 'clinicSettings', cleanUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `clinicSettings/${cleanUid}`);
  }

  let patientsSnap;
  try {
    patientsSnap = await getDocs(
      query(collection(db, 'patients'), where('ownerId', '==', cleanUid), limit(100))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'patients');
  }

  let doctorsSnap;
  try {
    doctorsSnap = await getDocs(
      query(collection(db, 'doctors'), where('ownerId', '==', cleanUid), limit(30))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'doctors');
  }

  let slotsSnap;
  try {
    slotsSnap = await getDocs(
      query(collection(db, 'slots'), where('ownerId', '==', cleanUid), limit(100))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'slots');
  }

  let logsSnap;
  try {
    logsSnap = await getDocs(
      query(collection(db, 'auditLogs'), where('ownerId', '==', cleanUid), limit(50))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'auditLogs');
  }

  const patients: Patient[] = [];
  for (const pDoc of patientsSnap.docs) {
    const pData = pDoc.data();
    const trtPath = `patients/${pDoc.id}/treatments`;
    let trtSnap;
    try {
      trtSnap = await getDocs(query(collection(db, 'patients', pDoc.id, 'treatments'), limit(50)));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, trtPath);
    }
    const treatments: TreatmentRecord[] = trtSnap.docs.map((tDoc) => {
      const td = tDoc.data();
      return {
        visitId: String(td.visitId || tDoc.id),
        date: String(td.date || ''),
        doctorName: String(td.doctorName || ''),
        details: String(td.details || ''),
        od: td.od || { sph: '-', cyl: '-', axis: '-', add: '-', va: '6/6' },
        os: td.os || { sph: '-', cyl: '-', axis: '-', add: '-', va: '6/6' },
        pd: String(td.pd || ''),
        prescription: String(td.prescription || ''),
        remarks: String(td.remarks || ''),
        nextVisitDate: String(td.nextVisitDate || ''),
        internalIcd: td.internalIcd ? String(td.internalIcd) : '',
        internalMargin: td.internalMargin ? String(td.internalMargin) : '',
        internalNotes: td.internalNotes ? String(td.internalNotes) : '',
        rxNumber: td.rxNumber ? String(td.rxNumber) : '',
        invoiceNumber: td.invoiceNumber ? String(td.invoiceNumber) : '',
      };
    });
    treatments.sort((a, b) => a.date.localeCompare(b.date));

    patients.push({
      id: String(pData.id || pDoc.id),
      name: String(pData.name || ''),
      age: Number(pData.age || 30),
      gender: String(pData.gender || 'Male'),
      dob: String(pData.dob || ''),
      mobile: String(pData.mobile || ''),
      address: String(pData.address || ''),
      regDate: String(pData.regDate || ''),
      registeredBy: String(pData.registeredBy || ''),
      treatments,
    });
  }
  patients.sort((a, b) => a.id.localeCompare(b.id));

  const doctors: DoctorProfile[] = doctorsSnap.docs.map((dDoc) => {
    const dd = dDoc.data();
    return {
      id: String(dd.id || dDoc.id),
      name: String(dd.name || ''),
      fullName: String(dd.fullName || ''),
      qualification: String(dd.qualification || ''),
      regNumber: String(dd.regNumber || ''),
      email: String(dd.email || ''),
      cubicle: String(dd.cubicle || 'Cubicle #1'),
      days: String(dd.days || 'Mon - Sat'),
      morningShift: String(dd.morningShift || ''),
      eveningShift: String(dd.eveningShift || ''),
      slotCapacityPerHour: Number(dd.slotCapacityPerHour || 5),
      availabilityBadge: String(dd.availabilityBadge || 'Always Available'),
      scheduleSummary: String(dd.scheduleSummary || ''),
      colorTheme: (dd.colorTheme as DoctorProfile['colorTheme']) || 'sky',
      isAdmin: Boolean(dd.isAdmin),
    };
  });
  doctors.sort((a, b) => a.id.localeCompare(b.id));

  const slots: OpdSlotBooking[] = slotsSnap.docs.map((sDoc) => {
    const sd = sDoc.data();
    return {
      id: String(sd.id || sDoc.id),
      patientId: String(sd.patientId || ''),
      patientName: String(sd.patientName || ''),
      doctorName: String(sd.doctorName || ''),
      cubicle: String(sd.cubicle || 'Cubicle #1'),
      date: String(sd.date || ''),
      timeSlot: String(sd.timeSlot || ''),
      reason: String(sd.reason || ''),
      status: (sd.status as OpdSlotBooking['status']) || 'Scheduled',
      createdAt: String(sd.date || ''),
    };
  });

  const auditLogs: AuditLogEntry[] = logsSnap.docs.map((lDoc) => {
    const ld = lDoc.data();
    return {
      id: String(ld.id || lDoc.id),
      timestamp: String(ld.timestamp || ''),
      actor: String(ld.actor || ''),
      action: String(ld.action || ''),
      details: String(ld.details || ''),
    };
  });
  auditLogs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const settingsData = settingsSnap.exists() ? settingsSnap.data() : null;
  const hasCloudData =
    patients.length > 0 || doctors.length > 0 || Boolean(settingsData?.seededDemo);

  return {
    hasCloudData,
    patients,
    doctors,
    slots,
    activeDoctorFullName: settingsData?.activeDoctorFullName
      ? String(settingsData.activeDoctorFullName)
      : undefined,
    emailSchedule: settingsData?.emailSchedule as EmailScheduleConfig | undefined,
    auditLogs,
  };
}

export async function seedWorkspaceToFirestore(
  uid: string,
  state: ClinicDatabaseState
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const settingsRef = doc(db, 'clinicSettings', cleanUid);

  try {
    const existingSettings = await getDoc(settingsRef);
    if (existingSettings.exists() && existingSettings.data()?.seededDemo === true) {
      return;
    }

    const batch = writeBatch(db);
    batch.set(settingsRef, {
      ownerId: cleanUid,
      activeDoctorFullName: clamp(
        state.activeDoctorFullName || DEFAULT_CLINIC_STATE.activeDoctorFullName,
        200
      ),
      emailSchedule: formatEmailSchedule(state.emailSchedule),
      seededDemo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const d of state.doctors.slice(0, 10)) {
      const dKey = doctorDocKey(cleanUid, d.id);
      batch.set(doc(db, 'doctors', dKey), {
        id: cleanId(d.id, 'DOC-01', 64),
        ownerId: cleanUid,
        name: clamp(d.name, 120),
        fullName: clamp(d.fullName, 200),
        qualification: clamp(d.qualification, 160),
        regNumber: clamp(d.regNumber, 64),
        email: clamp(d.email, 200),
        cubicle: clamp(d.cubicle, 64),
        days: clamp(d.days, 64),
        morningShift: clamp(d.morningShift, 64),
        eveningShift: clamp(d.eveningShift, 64),
        slotCapacityPerHour: Math.min(Math.max(Math.round(d.slotCapacityPerHour || 5), 1), 50),
        availabilityBadge: clamp(d.availabilityBadge || 'Always Available', 64),
        scheduleSummary: clamp(d.scheduleSummary || 'Daily @ 8:00 PM Summary', 120),
        colorTheme: d.colorTheme || 'sky',
        isAdmin: Boolean(d.isAdmin),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const p of state.patients.slice(0, 10)) {
      const pKey = patientDocKey(cleanUid, p.id);
      const gender = p.gender === 'Female' || p.gender === 'Other' ? p.gender : 'Male';
      batch.set(doc(db, 'patients', pKey), {
        id: cleanId(p.id, 'DD001', 32),
        ownerId: cleanUid,
        name: clamp(p.name, 120),
        age: Math.min(Math.max(Math.round(p.age || 30), 0), 130),
        gender,
        dob: clamp(p.dob, 32),
        mobile: clamp(p.mobile || '9000000000', 32),
        address: clamp(p.address, 300),
        regDate: clamp(p.regDate || new Date().toISOString().substring(0, 10), 32),
        registeredBy: clamp(p.registeredBy || 'Dr. Sharma (Admin)', 120),
        treatmentCount: p.treatments?.length || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const trt of (p.treatments || []).slice(0, 10)) {
        const tId = cleanId(trt.visitId, 'TRT-101', 64);
        batch.set(doc(db, 'patients', pKey, 'treatments', tId), {
          visitId: tId,
          patientDocId: pKey,
          ownerId: cleanUid,
          date: clamp(trt.date || p.regDate, 32),
          doctorName: clamp(trt.doctorName || state.activeDoctorFullName, 160),
          details: clamp(trt.details || 'Eye Examination', 500),
          od: formatEyeMap(trt.od),
          os: formatEyeMap(trt.os),
          pd: clamp(trt.pd, 32),
          prescription: clamp(trt.prescription || 'Prescription as evaluated', 500),
          remarks: clamp(trt.remarks, 500),
          nextVisitDate: clamp(trt.nextVisitDate, 32),
          internalIcd: clamp(trt.internalIcd, 120),
          internalMargin: clamp(trt.internalMargin, 120),
          internalNotes: clamp(trt.internalNotes, 600),
          rxNumber: clamp(trt.rxNumber, 64),
          invoiceNumber: clamp(trt.invoiceNumber, 64),
          createdAt: serverTimestamp(),
        });
      }
    }

    for (const s of state.slots.slice(0, 10)) {
      const sKey = slotDocKey(cleanUid, s.id);
      const pKey = patientDocKey(cleanUid, s.patientId);
      if (!state.patients.some((p) => p.id === s.patientId)) continue;
      batch.set(doc(db, 'slots', sKey), {
        id: cleanId(s.id, 'SLT-101', 64),
        ownerId: cleanUid,
        patientId: cleanId(s.patientId, 'DD001', 32),
        patientDocId: pKey,
        patientName: clamp(s.patientName, 120),
        doctorName: clamp(s.doctorName, 120),
        cubicle: clamp(s.cubicle || 'Cubicle #1', 64),
        date: clamp(s.date, 32),
        timeSlot: clamp(s.timeSlot, 32),
        reason: clamp(s.reason || 'Eye Refraction Checkup', 300),
        status: 'Scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'clinicSettings & batch seed');
  }
}

export async function createPatientInFirestore(uid: string, patient: Patient): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const pKey = patientDocKey(cleanUid, patient.id);
  const gender = patient.gender === 'Female' || patient.gender === 'Other' ? patient.gender : 'Male';
  try {
    await setDoc(doc(db, 'patients', pKey), {
      id: cleanId(patient.id, 'DD001', 32),
      ownerId: cleanUid,
      name: clamp(patient.name, 120),
      age: Math.min(Math.max(Math.round(patient.age || 30), 0), 130),
      gender,
      dob: clamp(patient.dob, 32),
      mobile: clamp(patient.mobile || '9000000000', 32),
      address: clamp(patient.address, 300),
      regDate: clamp(patient.regDate || new Date().toISOString().substring(0, 10), 32),
      registeredBy: clamp(patient.registeredBy || 'Clinic Staff', 120),
      treatmentCount: patient.treatments?.length || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `patients/${pKey}`);
  }
}

export async function addTreatmentInFirestore(
  uid: string,
  patient: Patient,
  treatment: TreatmentRecord
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const pKey = patientDocKey(cleanUid, patient.id);
  const tId = cleanId(treatment.visitId, `TRT-${Date.now()}`, 64);
  try {
    const pRef = doc(db, 'patients', pKey);
    const pSnap = await getDoc(pRef);
    const batch = writeBatch(db);
    if (!pSnap.exists()) {
      const gender = patient.gender === 'Female' || patient.gender === 'Other' ? patient.gender : 'Male';
      batch.set(pRef, {
        id: cleanId(patient.id, 'DD001', 32),
        ownerId: cleanUid,
        name: clamp(patient.name, 120),
        age: Math.min(Math.max(Math.round(patient.age || 30), 0), 130),
        gender,
        dob: clamp(patient.dob, 32),
        mobile: clamp(patient.mobile || '9000000000', 32),
        address: clamp(patient.address, 300),
        regDate: clamp(patient.regDate || new Date().toISOString().substring(0, 10), 32),
        registeredBy: clamp(patient.registeredBy || 'Clinic Staff', 120),
        treatmentCount: (patient.treatments?.length || 0) + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(pRef, {
        treatmentCount: (patient.treatments?.length || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'patients', pKey, 'treatments', tId), {
      visitId: tId,
      patientDocId: pKey,
      ownerId: cleanUid,
      date: clamp(treatment.date, 32),
      doctorName: clamp(treatment.doctorName, 160),
      details: clamp(treatment.details || 'Eye Checkup', 500),
      od: formatEyeMap(treatment.od),
      os: formatEyeMap(treatment.os),
      pd: clamp(treatment.pd, 32),
      prescription: clamp(treatment.prescription || 'Prescription as evaluated', 500),
      remarks: clamp(treatment.remarks, 500),
      nextVisitDate: clamp(treatment.nextVisitDate, 32),
      internalIcd: clamp(treatment.internalIcd, 120),
      internalMargin: clamp(treatment.internalMargin, 120),
      internalNotes: clamp(treatment.internalNotes, 600),
      rxNumber: clamp(treatment.rxNumber, 64),
      invoiceNumber: clamp(treatment.invoiceNumber, 64),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `patients/${pKey}/treatments/${tId}`);
  }
}

export async function importPatientsInFirestore(
  uid: string,
  imported: Patient[]
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  try {
    const batch = writeBatch(db);
    for (const p of imported) {
      const pKey = patientDocKey(cleanUid, p.id);
      const gender = p.gender === 'Female' || p.gender === 'Other' ? p.gender : 'Male';
      batch.set(doc(db, 'patients', pKey), {
        id: cleanId(p.id, 'DD001', 32),
        ownerId: cleanUid,
        name: clamp(p.name, 120),
        age: Math.min(Math.max(Math.round(p.age || 30), 0), 130),
        gender,
        dob: clamp(p.dob, 32),
        mobile: clamp(p.mobile || '9000000000', 32),
        address: clamp(p.address, 300),
        regDate: clamp(p.regDate || new Date().toISOString().substring(0, 10), 32),
        registeredBy: clamp(p.registeredBy || 'Excel Import', 120),
        treatmentCount: p.treatments?.length || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      for (const trt of p.treatments || []) {
        const tId = cleanId(trt.visitId, `TRT-${Date.now()}`, 64);
        batch.set(doc(db, 'patients', pKey, 'treatments', tId), {
          visitId: tId,
          patientDocId: pKey,
          ownerId: cleanUid,
          date: clamp(trt.date || p.regDate, 32),
          doctorName: clamp(trt.doctorName || 'Dr. Rajesh Sharma', 160),
          details: clamp(trt.details || 'Imported Checkup', 500),
          od: formatEyeMap(trt.od),
          os: formatEyeMap(trt.os),
          pd: clamp(trt.pd, 32),
          prescription: clamp(trt.prescription || 'Standard correction', 500),
          remarks: clamp(trt.remarks, 500),
          nextVisitDate: clamp(trt.nextVisitDate, 32),
          internalIcd: clamp(trt.internalIcd, 120),
          internalMargin: clamp(trt.internalMargin, 120),
          internalNotes: clamp(trt.internalNotes, 600),
          rxNumber: clamp(trt.rxNumber, 64),
          invoiceNumber: clamp(trt.invoiceNumber, 64),
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'patients (import batch)');
  }
}

export async function createDoctorInFirestore(
  uid: string,
  doctor: DoctorProfile
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const dKey = doctorDocKey(cleanUid, doctor.id);
  try {
    await setDoc(doc(db, 'doctors', dKey), {
      id: cleanId(doctor.id, 'DOC-01', 64),
      ownerId: cleanUid,
      name: clamp(doctor.name, 120),
      fullName: clamp(doctor.fullName, 200),
      qualification: clamp(doctor.qualification, 160),
      regNumber: clamp(doctor.regNumber, 64),
      email: clamp(doctor.email, 200),
      cubicle: clamp(doctor.cubicle, 64),
      days: clamp(doctor.days, 64),
      morningShift: clamp(doctor.morningShift, 64),
      eveningShift: clamp(doctor.eveningShift, 64),
      slotCapacityPerHour: Math.min(Math.max(Math.round(doctor.slotCapacityPerHour || 5), 1), 50),
      availabilityBadge: clamp(doctor.availabilityBadge || 'Always Available', 64),
      scheduleSummary: clamp(doctor.scheduleSummary || 'Daily @ 8:00 PM Summary', 120),
      colorTheme: doctor.colorTheme || 'sky',
      isAdmin: Boolean(doctor.isAdmin),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `doctors/${dKey}`);
  }
}

export async function updateDoctorHoursInFirestore(
  uid: string,
  doctorId: string,
  patch: Partial<DoctorProfile>
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const dKey = doctorDocKey(cleanUid, doctorId);
  const safePatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.days !== undefined) safePatch.days = clamp(patch.days, 64);
  if (patch.morningShift !== undefined) safePatch.morningShift = clamp(patch.morningShift, 64);
  if (patch.eveningShift !== undefined) safePatch.eveningShift = clamp(patch.eveningShift, 64);
  if (patch.slotCapacityPerHour !== undefined) {
    safePatch.slotCapacityPerHour = Math.min(Math.max(Math.round(patch.slotCapacityPerHour), 1), 50);
  }
  if (patch.cubicle !== undefined) safePatch.cubicle = clamp(patch.cubicle, 64);
  if (patch.scheduleSummary !== undefined) safePatch.scheduleSummary = clamp(patch.scheduleSummary, 120);

  try {
    await updateDoc(doc(db, 'doctors', dKey), safePatch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `doctors/${dKey}`);
  }
}

export async function createSlotInFirestore(
  uid: string,
  slot: OpdSlotBooking
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const sKey = slotDocKey(cleanUid, slot.id);
  const pKey = patientDocKey(cleanUid, slot.patientId);
  try {
    await setDoc(doc(db, 'slots', sKey), {
      id: cleanId(slot.id, `SLT-${Date.now()}`, 64),
      ownerId: cleanUid,
      patientId: cleanId(slot.patientId, 'DD001', 32),
      patientDocId: pKey,
      patientName: clamp(slot.patientName, 120),
      doctorName: clamp(slot.doctorName, 120),
      cubicle: clamp(slot.cubicle || 'Cubicle #1', 64),
      date: clamp(slot.date, 32),
      timeSlot: clamp(slot.timeSlot, 32),
      reason: clamp(slot.reason || 'Eye Checkup', 300),
      status: 'Scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `slots/${sKey}`);
  }
}

export async function updateSlotStatusInFirestore(
  uid: string,
  slotId: string,
  status: OpdSlotBooking['status']
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const sKey = slotDocKey(cleanUid, slotId);
  try {
    await updateDoc(doc(db, 'slots', sKey), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `slots/${sKey}`);
  }
}

export async function saveClinicSettingsInFirestore(
  uid: string,
  activeDoctorFullName: string,
  emailSchedule: EmailScheduleConfig
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const ref = doc(db, 'clinicSettings', cleanUid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        activeDoctorFullName: clamp(activeDoctorFullName, 200),
        emailSchedule: formatEmailSchedule(emailSchedule),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: cleanUid,
        activeDoctorFullName: clamp(activeDoctorFullName, 200),
        emailSchedule: formatEmailSchedule(emailSchedule),
        seededDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `clinicSettings/${cleanUid}`);
  }
}

export async function appendAuditLogInFirestore(
  uid: string,
  entry: AuditLogEntry
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const logKey = cleanId(`${cleanUid}_${entry.id}`, `AUD-${Date.now()}`, 64);
  try {
    await setDoc(doc(db, 'auditLogs', logKey), {
      id: cleanId(entry.id, `AUD-${Date.now()}`, 64),
      ownerId: cleanUid,
      timestamp: clamp(entry.timestamp, 40),
      actor: clamp(entry.actor, 120),
      action: clamp(entry.action, 80),
      details: clamp(entry.details, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `auditLogs/${logKey}`);
  }
}

export async function createInquiryInFirestore(
  uid: string,
  payload: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    type: string;
    budget: string;
    timeline: string;
    message: string;
  }
): Promise<void> {
  const cleanUid = cleanId(uid, 'user', 128);
  const inqKey = cleanId(payload.id, `INQ-${Date.now()}`, 64);
  try {
    await setDoc(doc(db, 'inquiries', inqKey), {
      id: inqKey,
      ownerId: cleanUid,
      name: clamp(payload.name, 120),
      email: clamp(payload.email, 200),
      phone: clamp(payload.phone, 32),
      type: clamp(payload.type || 'clinic_portal', 64),
      budget: clamp(payload.budget || 'tier2', 64),
      timeline: clamp(payload.timeline || 'standard', 64),
      message: clamp(payload.message, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `inquiries/${inqKey}`);
  }
}
