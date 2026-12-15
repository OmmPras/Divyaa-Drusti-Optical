import React, { useState } from 'react';
import { CreditCard, Tag } from 'lucide-react';
import type { ClinicUser, Patient } from '../types';
import { getNextPatientId } from '../utils/exportUtils';

interface RegisterPatientViewProps {
  patients: Patient[];
  currentUser: ClinicUser;
  onRegister: (patient: Patient) => Promise<void>;
  onCancel: () => void;
}

export const RegisterPatientView: React.FC<RegisterPatientViewProps> = ({
  patients,
  currentUser,
  onRegister,
  onCancel,
}) => {
  const nextId = getNextPatientId(patients);
  const todayISO = new Date().toISOString().substring(0, 10);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !age || !mobile.trim()) return;
    setSubmitting(true);
    try {
      const newPatient: Patient = {
        id: nextId,
        name: name.trim(),
        age: parseInt(age, 10) || 30,
        gender,
        dob,
        mobile: mobile.trim(),
        address: address.trim(),
        regDate: todayISO,
        registeredBy: currentUser.name,
        treatments: [],
      };
      await onRegister(newPatient);
      setName('');
      setAge('');
      setDob('');
      setMobile('');
      setAddress('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
          <div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider inline-flex items-center gap-1">
              <Tag className="w-3 h-3" /> 100% Free Registration
            </span>
            <h2 className="text-base sm:text-xl font-bold text-slate-900 mt-1">
              Register New Patient
            </h2>
            <p className="text-xs text-slate-500">
              Auto-generates sequential unique Patient ID (e.g. DD001, DD002)
            </p>
          </div>
          <div className="sm:text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Assigned ID:</span>
            <span className="text-sm sm:text-base font-extrabold font-mono text-sky-700 bg-sky-50 px-3 py-1 rounded-lg border border-sky-200 inline-block tabular-nums">
              {nextId}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Patient Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar Patel"
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age *</label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 38"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Gender *</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                title="10 digit phone number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Residential Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, landmark, city..."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Registration Date
              </label>
              <input
                type="date"
                readOnly
                value={todayISO}
                className="w-full text-xs sm:text-sm bg-slate-100 border border-slate-200 rounded-xl p-2.5 sm:p-3 text-slate-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Registered By
              </label>
              <input
                type="text"
                readOnly
                value={currentUser.name}
                className="w-full text-xs sm:text-sm bg-slate-100 border border-slate-200 rounded-xl p-2.5 sm:p-3 text-slate-600 font-medium"
              />
            </div>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:flex-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              {submitting ? 'Generating Patient ID...' : 'Save & Generate Patient ID'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
