import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  UserCheck,
  CalendarPlus,
  Sliders,
  ListChecks,
  Clock,
  X,
  Info,
  CheckCircle2,
  Eye,
  Trash2,
} from 'lucide-react';
import type { DoctorProfile, OpdSlotBooking, Patient } from '../../types';

export type OpdTab = 'today' | 'book' | 'config' | 'queue';

interface OpdScheduleSlotsModalProps {
  open: boolean;
  initialTab: OpdTab;
  initialDoctorName?: string;
  doctors: DoctorProfile[];
  patients: Patient[];
  slots: OpdSlotBooking[];
  onClose: () => void;
  onBookSlot: (booking: Omit<OpdSlotBooking, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  onUpdateSlotStatus: (slotId: string, status: OpdSlotBooking['status']) => Promise<void>;
  onUpdateDoctorHours: (doctorId: string, patch: Partial<DoctorProfile>) => Promise<void>;
  onSelectPatient: (patientId: string) => void;
}

const TIME_SLOTS = [
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
];

export const OpdScheduleSlotsModal: React.FC<OpdScheduleSlotsModalProps> = ({
  open,
  initialTab,
  initialDoctorName,
  doctors,
  patients,
  slots,
  onClose,
  onBookSlot,
  onUpdateSlotStatus,
  onUpdateDoctorHours,
  onSelectPatient,
}) => {
  const todayISO = new Date().toISOString().substring(0, 10);
  const [activeTab, setActiveTab] = useState<OpdTab>(initialTab);

  // Booking form state
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || 'DD001');
  const [selectedDoctorName, setSelectedDoctorName] = useState(
    initialDoctorName || doctors[0]?.name || 'Dr. Rajesh Sharma'
  );
  const [slotDate, setSlotDate] = useState(todayISO);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('11:30 AM');
  const [reason, setReason] = useState('Comprehensive Eye Refraction & Power Check');
  const [bookingBusy, setBookingBusy] = useState(false);

  // Doctor Hours Config state
  const [editingDocId, setEditingDocId] = useState(doctors[0]?.id || 'DOC-01');
  const [editDays, setEditDays] = useState('');
  const [editMorning, setEditMorning] = useState('');
  const [editEvening, setEditEvening] = useState('');
  const [editCapacity, setEditCapacity] = useState(5);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      if (initialDoctorName) {
        setSelectedDoctorName(initialDoctorName);
      }
      if (patients.length > 0 && !patients.some((p) => p.id === selectedPatientId)) {
        setSelectedPatientId(patients[0].id);
      }
    }
  }, [open, initialTab, initialDoctorName, patients, selectedPatientId]);

  useEffect(() => {
    const doc = doctors.find((d) => d.id === editingDocId);
    if (doc) {
      setEditDays(doc.days);
      setEditMorning(doc.morningShift);
      setEditEvening(doc.eveningShift);
      setEditCapacity(doc.slotCapacityPerHour);
    }
  }, [editingDocId, doctors]);

  if (!open) return null;

  const selectedDocObj = doctors.find((d) => d.name === selectedDoctorName) || doctors[0];

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === selectedPatientId);
    if (!patient || !selectedDocObj) return;
    setBookingBusy(true);
    try {
      await onBookSlot({
        patientId: patient.id,
        patientName: patient.name,
        doctorName: selectedDocObj.name,
        cubicle: selectedDocObj.cubicle,
        date: slotDate,
        timeSlot: selectedTimeSlot,
        reason: reason.trim() || 'Eye Refraction Checkup',
      });
      setActiveTab('queue');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleSaveDoctorHours = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateDoctorHours(editingDocId, {
      days: editDays,
      morningShift: editMorning,
      eveningShift: editEvening,
      slotCapacityPerHour: editCapacity,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-sky-950 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold">
                  Doctor Visiting Timings &amp; Eye Testing Slot Scheduling
                </h3>
                <span className="text-[11px] font-mono text-emerald-300">· Live OPD Queue</span>
              </div>
              <p className="text-xs text-teal-200 mt-0.5">
                Configure visiting hours, view assigned cubicles &amp; book patient refraction tests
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

        {/* Sub-Tabs */}
        <div className="px-4 pt-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`px-3 py-2 text-xs border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'today'
                ? 'font-bold border-teal-600 text-teal-900'
                : 'font-semibold border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
            Today&apos;s Visiting Roster
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className={`px-3 py-2 text-xs border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'book'
                ? 'font-bold border-sky-600 text-sky-900'
                : 'font-semibold border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarPlus className="w-3.5 h-3.5 text-sky-600" />
            Book Testing Slot
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`px-3 py-2 text-xs border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'config'
                ? 'font-bold border-indigo-600 text-indigo-900'
                : 'font-semibold border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            Visiting Hours Config
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`px-3 py-2 text-xs border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'queue'
                ? 'font-bold border-amber-600 text-amber-900'
                : 'font-semibold border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5 text-amber-600" />
            Testing Queue ({slots.filter((s) => s.status !== 'Cancelled').length})
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs custom-scrollbar flex-1 bg-slate-50/50">
          {activeTab === 'today' && (
            <div className="space-y-3">
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-sky-600 shrink-0" />
                  <p className="text-xs text-sky-900">
                    <strong>Today:</strong> <span className="font-mono font-bold">{todayISO}</span> · Eye OPD is functioning at normal capacity.
                  </p>
                </div>
                <span className="text-[11px] text-emerald-800 font-mono font-bold">
                  {doctors.length} Doctors On Duty
                </span>
              </div>

              <div className="space-y-2.5">
                {doctors.map((doc) => {
                  const bookedCount = slots.filter(
                    (s) => s.doctorName === doc.name && s.date === todayISO && s.status !== 'Cancelled'
                  ).length;
                  const freeCount = Math.max(doc.slotCapacityPerHour * 2 - bookedCount, 0);
                  return (
                    <div
                      key={doc.id}
                      className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs font-bold text-slate-900">{doc.fullName}</h4>
                            <span className="text-[10px] font-mono text-slate-500">· {doc.cubicle}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {doc.days} · Reg #{doc.regNumber}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-600 font-mono">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-teal-600" /> Morning: {doc.morningShift}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-sky-600" /> Evening: {doc.eveningShift}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">Refraction Slots</span>
                          <strong className="text-xs font-bold text-emerald-700 font-mono tabular-nums">
                            {freeCount} Free Today
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDoctorName(doc.name);
                            setActiveTab('book');
                          }}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                        >
                          Book Slot
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'book' && (
            <form
              onSubmit={handleBookSubmit}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CalendarPlus className="w-4 h-4 text-teal-600" />
                  Schedule Patient Eye Refraction &amp; Checkup Slot
                </h4>
                <span className="text-[10px] font-mono text-teal-800 font-bold">
                  Free Walk-In &amp; Advance Booking
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Select Patient *
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white font-medium"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.name} ({p.age} {p.gender[0]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Attending Doctor &amp; Cubicle *
                  </label>
                  <select
                    value={selectedDoctorName}
                    onChange={(e) => setSelectedDoctorName(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white font-medium"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.cubicle} · {d.days})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Date of Examination *
                  </label>
                  <input
                    type="date"
                    required
                    value={slotDate}
                    onChange={(e) => setSlotDate(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Checkup Reason / Notes
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Progressive lens refraction"
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Select Available Time Slot *
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {TIME_SLOTS.map((ts) => {
                    const isTaken = slots.some(
                      (s) =>
                        s.doctorName === selectedDoctorName &&
                        s.date === slotDate &&
                        s.timeSlot === ts &&
                        s.status !== 'Cancelled'
                    );
                    const isPicked = selectedTimeSlot === ts;
                    return (
                      <button
                        key={ts}
                        type="button"
                        disabled={isTaken}
                        onClick={() => setSelectedTimeSlot(ts)}
                        className={`py-2 px-2 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                          isTaken
                            ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                            : isPicked
                            ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-teal-400'
                        }`}
                      >
                        {ts}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={bookingBusy}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {bookingBusy ? 'Booking Slot...' : 'Confirm Eye Testing Slot'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'config' && (
            <form
              onSubmit={handleSaveDoctorHours}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5"
            >
              <div className="border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Admin Visiting Hours &amp; Slot Capacity Configuration
                </h4>
                <p className="text-[11px] text-slate-500">
                  Update clinic OPD shifts and hourly refraction slot capacity per optometrist.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Select Doctor to Configure
                </label>
                <select
                  value={editingDocId}
                  onChange={(e) => setEditingDocId(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white font-semibold"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.cubicle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Operating Days
                  </label>
                  <input
                    type="text"
                    value={editDays}
                    onChange={(e) => setEditDays(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Hourly Slot Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(Number(e.target.value) || 4)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Morning Shift Timing
                  </label>
                  <input
                    type="text"
                    value={editMorning}
                    onChange={(e) => setEditMorning(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Evening Shift Timing
                  </label>
                  <input
                    type="text"
                    value={editEvening}
                    onChange={(e) => setEditEvening(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm cursor-pointer"
                >
                  Save Visiting Hours
                </button>
              </div>
            </form>
          )}

          {activeTab === 'queue' && (
            <div className="space-y-2.5">
              {slots.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500">
                  No scheduled testing slots yet. Switch to &quot;Book Testing Slot&quot; to add an appointment.
                </div>
              ) : (
                slots.map((slot) => (
                  <div
                    key={slot.id}
                    className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-sky-700">{slot.patientId}</span>
                        <span className="font-bold text-slate-900">{slot.patientName}</span>
                        <span className="text-[11px] font-mono text-slate-500">
                          · {slot.date} @ {slot.timeSlot}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {slot.doctorName} ({slot.cubicle}) · {slot.reason}
                      </p>
                      <span
                        className={`inline-block mt-1 text-[10px] font-bold uppercase ${
                          slot.status === 'Completed'
                            ? 'text-emerald-700'
                            : slot.status === 'Cancelled'
                            ? 'text-rose-600'
                            : slot.status === 'In Cubicle'
                            ? 'text-sky-700'
                            : 'text-amber-700'
                        }`}
                      >
                        Status: {slot.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectPatient(slot.patientId);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Open Rx
                      </button>
                      {slot.status === 'Scheduled' && (
                        <button
                          type="button"
                          onClick={() => onUpdateSlotStatus(slot.id, 'Completed')}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Complete
                        </button>
                      )}
                      {slot.status !== 'Cancelled' && slot.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => onUpdateSlotStatus(slot.id, 'Cancelled')}
                          className="px-2 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 rounded-lg text-[11px] font-semibold cursor-pointer"
                          title="Cancel Slot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
