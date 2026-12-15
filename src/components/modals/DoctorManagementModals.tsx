import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  ShieldCheck,
  Plus,
  X,
  Mail,
  Clock,
  Send,
  Check,
  FileSpreadsheet,
  Shield,
} from 'lucide-react';
import type { DoctorProfile, EmailScheduleConfig } from '../../types';

interface ManageDoctorsModalProps {
  open: boolean;
  doctors: DoctorProfile[];
  activeDoctorFullName: string;
  onClose: () => void;
  onAssignDoctor: (fullName: string) => void;
  onAddDoctor: (payload: { name: string; qualification: string }) => Promise<void>;
}

export const ManageDoctorsModal: React.FC<ManageDoctorsModalProps> = ({
  open,
  doctors,
  activeDoctorFullName,
  onClose,
  onAssignDoctor,
  onAddDoctor,
}) => {
  const [newName, setNewName] = useState('');
  const [newQual, setNewQual] = useState('');
  const [adding, setAdding] = useState(false);

  if (!open) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await onAddDoctor({
        name: newName.trim(),
        qualification: newQual.trim() || 'M.Optom, Refractionist',
      });
      setNewName('');
      setNewQual('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Clinic Doctors &amp; Optometrists Directory</h3>
              <p className="text-[11px] text-sky-300">
                Admin Authority: Choose, Assign, and Authorize Prescribing Doctors
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3.5 text-xs custom-scrollbar">
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-4 h-4 text-sky-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-sky-950">Active Prescribing Doctor on Duty</p>
                <p className="text-[11px] text-sky-700 truncate">{activeDoctorFullName}</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-sky-800 shrink-0">ADMIN APPOINTED</span>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Registered Clinic Doctors
            </h4>
            <div className="space-y-2">
              {doctors.map((doc) => {
                const isActive =
                  activeDoctorFullName === doc.fullName || activeDoctorFullName.includes(doc.name);
                return (
                  <div
                    key={doc.id}
                    className={`border rounded-xl p-3 flex items-center justify-between gap-2 ${
                      isActive ? 'bg-sky-50/50 border-sky-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-sky-600 text-white' : 'bg-teal-100 text-teal-700'
                        }`}
                      >
                        {doc.isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{doc.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {doc.qualification} · Reg #{doc.regNumber}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onAssignDoctor(doc.fullName);
                        onClose();
                      }}
                      className={`px-2.5 py-1.5 font-bold text-[11px] rounded-lg transition shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {isActive ? 'Active' : 'Assign Doctor'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAdd} className="border-t border-slate-200 pt-3 space-y-2">
            <h4 className="text-xs font-bold text-slate-800">+ Add New Doctor to Roster</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-500 font-semibold mb-0.5">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. Sunita Patil"
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 font-semibold mb-0.5">
                  Designation &amp; Qualification *
                </label>
                <input
                  type="text"
                  value={newQual}
                  onChange={(e) => setNewQual(e.target.value)}
                  placeholder="e.g. M.Optom, Refractionist"
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={adding}
              className="w-full py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {adding ? 'Adding...' : 'Add Doctor to Roster'}
            </button>
          </form>
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface DoctorEmailScheduleModalProps {
  open: boolean;
  doctors: DoctorProfile[];
  initialDoctorName?: string;
  schedule: EmailScheduleConfig;
  onClose: () => void;
  onSaveSchedule: (config: EmailScheduleConfig) => Promise<void>;
  onSendTestEmail: (doctorName: string, email: string, time: string) => void;
}

export const DoctorEmailScheduleModal: React.FC<DoctorEmailScheduleModalProps> = ({
  open,
  doctors,
  initialDoctorName,
  schedule,
  onClose,
  onSaveSchedule,
  onSendTestEmail,
}) => {
  const [form, setForm] = useState<EmailScheduleConfig>(schedule);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialDoctorName) {
        const doc = doctors.find((d) => d.name === initialDoctorName);
        setForm({
          ...schedule,
          targetDoctorName: doc ? doc.name : initialDoctorName,
          targetDoctorEmail: doc ? doc.email : schedule.targetDoctorEmail,
        });
      } else {
        setForm(schedule);
      }
    }
  }, [open, initialDoctorName, doctors, schedule]);

  if (!open) return null;

  const handleDoctorChange = (name: string) => {
    const doc = doctors.find((d) => d.name === name);
    setForm((prev) => ({
      ...prev,
      targetDoctorName: name,
      targetDoctorEmail: doc ? doc.email : prev.targetDoctorEmail,
    }));
  };

  const handleFreqSelect = (freq: EmailScheduleConfig['frequency']) => {
    let time = form.scheduledTime;
    if (freq === 'daily_evening') time = '20:00';
    else if (freq === 'shift_end') time = '14:00';
    else if (freq === 'weekly') time = '19:00';
    setForm((prev) => ({ ...prev, frequency: freq, scheduledTime: time }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveSchedule(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-teal-900 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center border border-teal-500/30 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Doctor Email Delivery Schedule Settings</h3>
              <p className="text-[11px] text-sky-200 mt-0.5">
                Admin-configured daily reports, Excel logs &amp; OPD revenue summaries
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3.5 text-xs custom-scrollbar bg-slate-50/50">
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-sky-950 text-xs flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-sky-600" /> Target Doctor &amp; Roster Email
              </label>
              <span className="text-[10px] font-mono text-sky-800">Admin Roster Sync</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={form.targetDoctorName}
                onChange={(e) => handleDoctorChange(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white font-medium"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.fullName}
                  </option>
                ))}
              </select>
              <input
                type="email"
                value={form.targetDoctorEmail}
                onChange={(e) => setForm((p) => ({ ...p, targetDoctorEmail: e.target.value }))}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white font-mono"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
              <span>
                CC Archive: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono">clinic-audit@divyadrusti.in</code>
              </span>
              <label className="flex items-center gap-1 cursor-pointer text-slate-700 font-semibold">
                <input
                  type="checkbox"
                  checked={form.ccAdmin}
                  onChange={(e) => setForm((p) => ({ ...p, ccAdmin: e.target.checked }))}
                  className="rounded accent-sky-600"
                />
                <span>Send copy to Admin</span>
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
            <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-600" /> Delivery Frequency &amp; Timing
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { key: 'daily_evening', label: 'Daily Evening' },
                  { key: 'shift_end', label: 'Twice Daily' },
                  { key: 'weekly', label: 'Weekly Digest' },
                  { key: 'custom', label: 'Custom' },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleFreqSelect(item.key)}
                  className={`p-2 rounded-lg text-center text-[11px] transition cursor-pointer ${
                    form.frequency === item.key
                      ? 'border-2 border-sky-500 bg-sky-50/70 text-sky-800 font-bold'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Scheduled Time (IST)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={form.scheduledTime}
                    onChange={(e) => setForm((p) => ({ ...p, scheduledTime: e.target.value }))}
                    className="w-full text-xs font-mono font-bold border border-slate-300 rounded-lg p-2 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, scheduledTime: '20:00' }))}
                    className="px-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-mono font-bold shrink-0 cursor-pointer"
                  >
                    8 PM
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Trigger Condition
                </label>
                <select
                  value={form.triggerCondition}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      triggerCondition: e.target.value as EmailScheduleConfig['triggerCondition'],
                    }))
                  }
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white font-medium"
                >
                  <option value="always">Send automatically even if 0 visits</option>
                  <option value="only_active">Send only if new checkups recorded</option>
                  <option value="end_shift">Trigger on clinic register closing</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Report Contents Included
              </label>
              <span className="text-[10px] font-mono font-bold text-emerald-700">15-Column Format</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.attachExcelLogs}
                  onChange={(e) => setForm((p) => ({ ...p, attachExcelLogs: e.target.checked }))}
                  className="rounded accent-sky-600 mt-0.5"
                />
                <div className="text-[11px]">
                  <strong className="text-slate-900 block">15-Column Master Excel (.xlsx)</strong>
                  <span className="text-[10px] text-slate-500">Refraction powers &amp; patient history</span>
                </div>
              </label>
              <label className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.attachPrescriptionsPdf}
                  onChange={(e) => setForm((p) => ({ ...p, attachPrescriptionsPdf: e.target.checked }))}
                  className="rounded accent-sky-600 mt-0.5"
                />
                <div className="text-[11px]">
                  <strong className="text-slate-900 block">Prescriptions &amp; Diagnoses</strong>
                  <span className="text-[10px] text-slate-500">Lenses prescribed &amp; ICD-10 breakdown</span>
                </div>
              </label>
              <label className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.attachRevenueTallyXml}
                  onChange={(e) => setForm((p) => ({ ...p, attachRevenueTallyXml: e.target.checked }))}
                  className="rounded accent-sky-600 mt-0.5"
                />
                <div className="text-[11px]">
                  <strong className="text-slate-900 block">Tax Invoice XML</strong>
                  <span className="text-[10px] text-slate-500">Tally / Zoho GST vouchers</span>
                </div>
              </label>
              <label className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.attachDoctorShareSummary}
                  onChange={(e) => setForm((p) => ({ ...p, attachDoctorShareSummary: e.target.checked }))}
                  className="rounded accent-sky-600 mt-0.5"
                />
                <div className="text-[11px]">
                  <strong className="text-slate-900 block">OPD Patient Count &amp; Split</strong>
                  <span className="text-[10px] text-slate-500">Consultation fee &amp; dispensing share</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="p-3.5 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSendTestEmail(form.targetDoctorName, form.targetDoctorEmail, form.scheduledTime)}
            className="px-3 py-2 text-xs font-bold bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 text-sky-600" /> Send Test Summary
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" /> Save Delivery Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
