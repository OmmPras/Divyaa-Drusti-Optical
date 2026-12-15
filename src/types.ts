export type UserRole = 'admin' | 'doctor' | 'staff';

export interface ClinicUser {
  id: string;
  role: UserRole;
  name: string;
  email?: string;
  authenticatedAt?: string;
}

export interface RefractionEye {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  va: string;
}

export interface TreatmentRecord {
  visitId: string;
  date: string;
  doctorName: string;
  details: string;
  od: RefractionEye;
  os: RefractionEye;
  pd: string;
  prescription: string;
  remarks: string;
  nextVisitDate: string;
  internalIcd?: string;
  internalMargin?: string;
  internalNotes?: string;
  rxNumber?: string;
  invoiceNumber?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | string;
  dob: string;
  mobile: string;
  address: string;
  regDate: string;
  registeredBy: string;
  treatments: TreatmentRecord[];
}

export interface DoctorProfile {
  id: string;
  name: string;
  fullName: string;
  qualification: string;
  regNumber: string;
  email: string;
  cubicle: string;
  days: string;
  morningShift: string;
  eveningShift: string;
  slotCapacityPerHour: number;
  availabilityBadge: string;
  scheduleSummary: string;
  colorTheme: 'sky' | 'teal' | 'indigo';
  isAdmin?: boolean;
}

export interface OpdSlotBooking {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  cubicle: string;
  date: string;
  timeSlot: string;
  reason: string;
  status: 'Scheduled' | 'In Cubicle' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface EmailScheduleConfig {
  targetDoctorName: string;
  targetDoctorEmail: string;
  ccAdmin: boolean;
  frequency: 'daily_evening' | 'shift_end' | 'weekly' | 'custom';
  scheduledTime: string;
  triggerCondition: 'always' | 'only_active' | 'end_shift';
  attachExcelLogs: boolean;
  attachPrescriptionsPdf: boolean;
  attachRevenueTallyXml: boolean;
  attachDoctorShareSummary: boolean;
  lastUpdatedNote: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  functional: boolean;
  timestamp?: string;
}

export interface ClinicDatabaseState {
  currentUser: ClinicUser;
  activeDoctorFullName: string;
  patients: Patient[];
  doctors: DoctorProfile[];
  slots: OpdSlotBooking[];
  emailSchedule: EmailScheduleConfig;
}
