import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_AUDIT_LOGS, DEFAULT_CLINIC_STATE } from './src/data/seedData.ts';
import type {
  AuditLogEntry,
  ClinicDatabaseState,
  DoctorProfile,
  OpdSlotBooking,
  Patient,
  TreatmentRecord,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'clinic-db.json');

interface PersistedStore {
  state: ClinicDatabaseState;
  auditLogs: AuditLogEntry[];
  inquiries: Array<{
    id: string;
    name: string;
    email: string;
    phone?: string;
    type: string;
    budget: string;
    timeline: string;
    message: string;
    createdAt: string;
  }>;
}

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: PersistedStore = {
      state: JSON.parse(JSON.stringify(DEFAULT_CLINIC_STATE)),
      auditLogs: JSON.parse(JSON.stringify(DEFAULT_AUDIT_LOGS)),
      inquiries: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as PersistedStore;
  } catch {
    const fallback: PersistedStore = {
      state: JSON.parse(JSON.stringify(DEFAULT_CLINIC_STATE)),
      auditLogs: JSON.parse(JSON.stringify(DEFAULT_AUDIT_LOGS)),
      inquiries: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function appendAudit(store: PersistedStore, actor: string, action: string, details: string): AuditLogEntry {
  const entry: AuditLogEntry = {
    id: 'AUD-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    actor,
    action,
    details,
  };
  store.auditLogs.unshift(entry);
  if (store.auditLogs.length > 100) {
    store.auditLogs.length = 100;
  }
  return entry;
}

function nextPatientId(patients: Patient[]): string {
  let maxNum = 0;
  for (const p of patients) {
    if (p.id && p.id.startsWith('DD')) {
      const n = parseInt(p.id.replace('DD', ''), 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return 'DD' + String(maxNum + 1).padStart(3, '0');
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '5mb' }));

  // Issue CSRF token cookie on API requests
  app.use('/api', (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.cookie('XSRF-TOKEN', 'dd-csrf-token-active', {
      sameSite: 'strict',
      httpOnly: false,
      path: '/',
    });
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, status: 'online', clinic: 'Divya Drusti Opticals' });
  });

  app.get('/api/state', (_req, res) => {
    const store = ensureStore();
    res.json({
      state: store.state,
      auditLogs: store.auditLogs,
    });
  });

  app.get('/api/patients', (_req, res) => {
    const store = ensureStore();
    res.json(store.state.patients);
  });

  app.post('/api/patients', (req, res) => {
    const store = ensureStore();
    const payload = req.body as Partial<Patient>;
    if (!payload.name || !payload.mobile) {
      res.status(400).json({ error: 'Patient name and mobile are required' });
      return;
    }

    let id = (payload.id || '').trim();
    if (!id || store.state.patients.some((p) => p.id === id)) {
      id = nextPatientId(store.state.patients);
    }

    const newPatient: Patient = {
      id,
      name: String(payload.name).trim(),
      age: Number(payload.age) || 30,
      gender: String(payload.gender || 'Male'),
      dob: String(payload.dob || ''),
      mobile: String(payload.mobile).trim(),
      address: String(payload.address || ''),
      regDate: String(payload.regDate || new Date().toISOString().substring(0, 10)),
      registeredBy: String(payload.registeredBy || store.state.currentUser.name),
      treatments: Array.isArray(payload.treatments) ? payload.treatments : [],
    };

    store.state.patients.push(newPatient);
    appendAudit(store, newPatient.registeredBy, 'REGISTER_PATIENT', `Registered new patient ${newPatient.name} with ID ${newPatient.id}`);
    writeStore(store);

    res.status(201).json(newPatient);
  });

  app.post('/api/patients/import', (req, res) => {
    const store = ensureStore();
    const incoming = req.body?.patients;
    if (!Array.isArray(incoming)) {
      res.status(400).json({ error: 'Expected patients array' });
      return;
    }

    let addedCount = 0;
    let adjustedCount = 0;
    const added: Patient[] = [];

    for (const item of incoming) {
      if (!item || !item.name) continue;
      let finalId = String(item.id || '').trim();
      if (!finalId || store.state.patients.some((p) => p.id === finalId)) {
        adjustedCount++;
        finalId = nextPatientId(store.state.patients);
      }
      const patient: Patient = {
        ...item,
        id: finalId,
        treatments: Array.isArray(item.treatments) ? item.treatments : [],
      };
      store.state.patients.push(patient);
      added.push(patient);
      addedCount++;
    }

    appendAudit(
      store,
      store.state.currentUser.name,
      'IMPORT_EXCEL',
      `Imported ${addedCount} patients from Excel (${adjustedCount} duplicate IDs adjusted).`
    );
    writeStore(store);

    res.status(201).json({ addedCount, adjustedCount, patients: store.state.patients, added });
  });

  app.post('/api/patients/:id/treatments', (req, res) => {
    const store = ensureStore();
    const patientId = req.params.id;
    const patient = store.state.patients.find((p) => p.id === patientId);
    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const body = req.body as Partial<TreatmentRecord>;
    const visitIndex = patient.treatments.length + 1;
    const suffix = String.fromCharCode(64 + Math.min(26, visitIndex));
    const newTreatment: TreatmentRecord = {
      visitId: body.visitId || `TRT-${Math.floor(100 + Math.random() * 900)}`,
      date: body.date || new Date().toISOString().substring(0, 10),
      doctorName: body.doctorName || store.state.activeDoctorFullName,
      details: body.details || 'Eye Checkup & Vision Assessment',
      od: body.od || { sph: '-', cyl: '-', axis: '-', add: '-', va: '6/6' },
      os: body.os || { sph: '-', cyl: '-', axis: '-', add: '-', va: '6/6' },
      pd: body.pd || '',
      prescription: body.prescription || 'Prescription as evaluated',
      remarks: body.remarks || '',
      nextVisitDate: body.nextVisitDate || '',
      internalIcd: body.internalIcd || '',
      internalMargin: body.internalMargin || '',
      internalNotes: body.internalNotes || '',
      rxNumber: body.rxNumber || `RX-${new Date().getFullYear()}-${patient.id}-${suffix}`,
      invoiceNumber: body.invoiceNumber || `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
    };

    patient.treatments.push(newTreatment);
    appendAudit(
      store,
      store.state.currentUser.name,
      'ADD_TREATMENT',
      `Added Visit #${patient.treatments.length} for ${patient.id} (${patient.name})`
    );
    writeStore(store);

    res.status(201).json(newTreatment);
  });

  app.get('/api/doctors', (_req, res) => {
    const store = ensureStore();
    res.json(store.state.doctors);
  });

  app.post('/api/doctors', (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<DoctorProfile>;
    if (!body.name) {
      res.status(400).json({ error: 'Doctor name is required' });
      return;
    }

    const nextNum = store.state.doctors.length + 1;
    const shortName = body.name.trim();
    const qual = (body.qualification || 'M.Optom, Refractionist').trim();
    const newDoc: DoctorProfile = {
      id: `DOC-${String(nextNum).padStart(2, '0')}`,
      name: shortName,
      fullName: `${shortName}, ${qual}`,
      qualification: qual,
      regNumber: body.regNumber || `SOC-KA-${4400 + nextNum}`,
      email: body.email || `${shortName.toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.')}@divyadrusti.in`,
      cubicle: body.cubicle || `Cubicle #${nextNum}`,
      days: body.days || 'Mon - Sat',
      morningShift: body.morningShift || '10:00 AM – 1:30 PM',
      eveningShift: body.eveningShift || '5:00 PM – 8:30 PM',
      slotCapacityPerHour: Number(body.slotCapacityPerHour) || 5,
      availabilityBadge: 'Always Available',
      scheduleSummary: 'Daily @ 8:00 PM Summary',
      colorTheme: nextNum % 3 === 0 ? 'indigo' : nextNum % 2 === 0 ? 'teal' : 'sky',
      isAdmin: false,
    };

    store.state.doctors.push(newDoc);
    appendAudit(store, store.state.currentUser.name, 'ADD_DOCTOR', `Added ${newDoc.fullName} to clinic roster`);
    writeStore(store);
    res.status(201).json(newDoc);
  });

  app.patch('/api/doctors/:id', (req, res) => {
    const store = ensureStore();
    const doc = store.state.doctors.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }
    const { days, morningShift, eveningShift, slotCapacityPerHour, cubicle, scheduleSummary } = req.body;
    if (days !== undefined) doc.days = String(days);
    if (morningShift !== undefined) doc.morningShift = String(morningShift);
    if (eveningShift !== undefined) doc.eveningShift = String(eveningShift);
    if (slotCapacityPerHour !== undefined) doc.slotCapacityPerHour = Number(slotCapacityPerHour) || doc.slotCapacityPerHour;
    if (cubicle !== undefined) doc.cubicle = String(cubicle);
    if (scheduleSummary !== undefined) doc.scheduleSummary = String(scheduleSummary);

    appendAudit(store, store.state.currentUser.name, 'UPDATE_DOCTOR_HOURS', `Updated OPD schedule for ${doc.name}`);
    writeStore(store);
    res.json(doc);
  });

  app.post('/api/doctors/active', (req, res) => {
    const store = ensureStore();
    const { fullName } = req.body;
    if (!fullName) {
      res.status(400).json({ error: 'fullName is required' });
      return;
    }
    store.state.activeDoctorFullName = String(fullName);
    appendAudit(store, store.state.currentUser.name, 'DOCTOR_ASSIGNED', `Admin assigned prescribing doctor: ${fullName}`);
    writeStore(store);
    res.json({ activeDoctorFullName: store.state.activeDoctorFullName });
  });

  app.get('/api/slots', (_req, res) => {
    const store = ensureStore();
    res.json(store.state.slots);
  });

  app.post('/api/slots', (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<OpdSlotBooking>;
    if (!body.patientId || !body.doctorName || !body.date || !body.timeSlot) {
      res.status(400).json({ error: 'Patient, doctor, date, and timeSlot are required' });
      return;
    }
    const patient = store.state.patients.find((p) => p.id === body.patientId);
    const booking: OpdSlotBooking = {
      id: 'SLT-' + Math.floor(100 + Math.random() * 900),
      patientId: body.patientId,
      patientName: body.patientName || patient?.name || body.patientId,
      doctorName: body.doctorName,
      cubicle: body.cubicle || 'Cubicle #1',
      date: body.date,
      timeSlot: body.timeSlot,
      reason: body.reason || 'Comprehensive Eye Refraction & Power Check',
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
    };
    store.state.slots.unshift(booking);
    appendAudit(
      store,
      store.state.currentUser.name,
      'BOOK_OPD_SLOT',
      `Booked ${booking.timeSlot} on ${booking.date} for ${booking.patientId} (${booking.patientName}) with ${booking.doctorName}`
    );
    writeStore(store);
    res.status(201).json(booking);
  });

  app.patch('/api/slots/:id', (req, res) => {
    const store = ensureStore();
    const slot = store.state.slots.find((s) => s.id === req.params.id);
    if (!slot) {
      res.status(404).json({ error: 'Slot booking not found' });
      return;
    }
    if (req.body.status) {
      slot.status = req.body.status;
      appendAudit(store, store.state.currentUser.name, 'UPDATE_OPD_SLOT', `Marked slot ${slot.id} (${slot.patientName}) as ${slot.status}`);
      writeStore(store);
    }
    res.json(slot);
  });

  app.post('/api/schedule', (req, res) => {
    const store = ensureStore();
    store.state.emailSchedule = {
      ...store.state.emailSchedule,
      ...req.body,
      lastUpdatedNote: `Updated: Just now by ${store.state.currentUser.name}`,
    };
    appendAudit(
      store,
      store.state.currentUser.name,
      'UPDATE_EMAIL_SCHEDULE',
      `Updated delivery schedule for ${store.state.emailSchedule.targetDoctorName} (${store.state.emailSchedule.targetDoctorEmail})`
    );
    writeStore(store);
    res.json(store.state.emailSchedule);
  });

  app.post('/api/dispatch', (req, res) => {
    const store = ensureStore();
    const { action, details } = req.body;
    const entry = appendAudit(
      store,
      store.state.currentUser.name,
      action || 'DISPATCH_DOCTOR',
      details || `Dispatched report to ${store.state.emailSchedule.targetDoctorName}`
    );
    writeStore(store);
    res.json({ ok: true, log: entry });
  });

  app.get('/api/audit-logs', (_req, res) => {
    const store = ensureStore();
    res.json(store.auditLogs);
  });

  app.post('/api/audit-logs', (req, res) => {
    const store = ensureStore();
    const { action, details, actor } = req.body;
    const entry = appendAudit(store, actor || store.state.currentUser.name, action || 'EVENT', details || '');
    writeStore(store);
    res.status(201).json(entry);
  });

  app.post('/api/auth/login', (req, res) => {
    const store = ensureStore();
    const { email, password, role } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const lower = String(email).trim().toLowerCase();
    let targetRole: 'admin' | 'doctor' | 'staff' = role === 'doctor' ? 'doctor' : role === 'staff' ? 'staff' : 'admin';
    let userName = 'Dr. Sharma (Admin)';
    let userId = 'DOC-01';

    if (lower.includes('verma') || targetRole === 'doctor') {
      targetRole = 'doctor';
      userName = 'Dr. Verma (Optometrist)';
      userId = 'DOC-02';
    } else if (lower.includes('reception') || lower.includes('staff') || targetRole === 'staff') {
      targetRole = 'staff';
      userName = 'Reception Staff';
      userId = 'STF-01';
    }

    store.state.currentUser = {
      id: userId,
      role: targetRole,
      name: userName,
      email: lower,
      authenticatedAt: new Date().toISOString(),
    };
    appendAudit(store, userName, 'SECURE_LOGIN', `Authenticated ${userName} [Role: ${targetRole.toUpperCase()}]`);
    writeStore(store);

    res.json({ user: store.state.currentUser });
  });

  app.post('/api/auth/switch-role', (req, res) => {
    const store = ensureStore();
    const { role } = req.body;
    if (role === 'doctor') {
      store.state.currentUser = { id: 'DOC-02', role: 'doctor', name: 'Dr. Verma (Optometrist)' };
    } else if (role === 'staff') {
      store.state.currentUser = { id: 'STF-01', role: 'staff', name: 'Reception Staff' };
    } else {
      store.state.currentUser = { id: 'DOC-01', role: 'admin', name: 'Dr. Sharma (Admin)' };
    }
    appendAudit(store, store.state.currentUser.name, 'SWITCH_ROLE', `User session switched to ${store.state.currentUser.name}`);
    writeStore(store);
    res.json({ user: store.state.currentUser });
  });

  app.post('/api/inquiries', (req, res) => {
    const store = ensureStore();
    const { name, email, phone, type, budget, timeline, message } = req.body;
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required' });
      return;
    }
    const inquiry = {
      id: 'INQ-' + Date.now(),
      name: String(name),
      email: String(email),
      phone: phone ? String(phone) : '',
      type: String(type || 'clinic_portal'),
      budget: String(budget || 'tier2'),
      timeline: String(timeline || 'standard'),
      message: String(message),
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(inquiry);
    appendAudit(store, store.state.currentUser.name, 'PORTFOLIO_INQUIRY', `Project inquiry sent to Omm from ${email}`);
    writeStore(store);
    res.status(201).json({ ok: true, inquiry });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Divya Drusti Opticals Clinic Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
