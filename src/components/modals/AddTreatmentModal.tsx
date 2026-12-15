import React, { useState, useEffect } from 'react';
import { Eye, Glasses, Lock, Save, X, ShieldCheck } from 'lucide-react';
import type { DoctorProfile, Patient, TreatmentRecord } from '../../types';

interface AddTreatmentModalProps {
  open: boolean;
  patient: Patient | undefined;
  doctors: DoctorProfile[];
  activeDoctorFullName: string;
  onClose: () => void;
  onSave: (patientId: string, treatment: TreatmentRecord) => Promise<void>;
}

export const AddTreatmentModal: React.FC<AddTreatmentModalProps> = ({
  open,
  patient,
  doctors,
  activeDoctorFullName,
  onClose,
  onSave,
}) => {
  const todayISO = new Date().toISOString().substring(0, 10);
  const sixMonthsLater = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().substring(0, 10);
  })();

  const [doctorName, setDoctorName] = useState(activeDoctorFullName);
  const [date, setDate] = useState(todayISO);
  const [odSph, setOdSph] = useState('');
  const [odCyl, setOdCyl] = useState('');
  const [odAxis, setOdAxis] = useState('');
  const [odAdd, setOdAdd] = useState('');
  const [odVa, setOdVa] = useState('6/6, N6');
  const [osSph, setOsSph] = useState('');
  const [osCyl, setOsCyl] = useState('');
  const [osAxis, setOsAxis] = useState('');
  const [osAdd, setOsAdd] = useState('');
  const [osVa, setOsVa] = useState('6/6, N6');
  const [pd, setPd] = useState('63 mm');
  const [observations, setObservations] = useState('');
  const [prescription, setPrescription] = useState('');
  const [nextVisit, setNextVisit] = useState(sixMonthsLater);
  const [remarks, setRemarks] = useState('');
  const [internalIcd, setInternalIcd] = useState('');
  const [internalMargin, setInternalMargin] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDoctorName(activeDoctorFullName);
      setDate(new Date().toISOString().substring(0, 10));
      setNextVisit(sixMonthsLater);
    }
  }, [open, activeDoctorFullName, sixMonthsLater]);

  if (!open || !patient) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const visitIndex = (patient.treatments?.length || 0) + 1;
      const suffix = String.fromCharCode(64 + Math.min(26, visitIndex));
      const newRecord: TreatmentRecord = {
        visitId: 'TRT-' + Math.floor(100 + Math.random() * 900),
        date: date || todayISO,
        doctorName: doctorName || activeDoctorFullName,
        details: observations.trim() || 'Eye Checkup & Vision Assessment',
        od: {
          sph: odSph.trim() || '0.00',
          cyl: odCyl.trim() || '0.00',
          axis: odAxis.trim() || '-',
          add: odAdd.trim() || '-',
          va: odVa.trim() || '6/6',
        },
        os: {
          sph: osSph.trim() || '0.00',
          cyl: osCyl.trim() || '0.00',
          axis: osAxis.trim() || '-',
          add: osAdd.trim() || '-',
          va: osVa.trim() || '6/6',
        },
        pd: pd.trim(),
        prescription: prescription.trim() || 'Prescription as evaluated',
        remarks: remarks.trim() || 'Regular vision check',
        nextVisitDate: nextVisit,
        internalIcd: internalIcd.trim(),
        internalMargin: internalMargin.trim(),
        internalNotes: internalNotes.trim(),
        rxNumber: `RX-${new Date().getFullYear()}-${patient.id}-${suffix}`,
        invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      };
      await onSave(patient.id, newRecord);
      setOdSph('');
      setOdCyl('');
      setOdAxis('');
      setOdAdd('');
      setOsSph('');
      setOsCyl('');
      setOsAxis('');
      setOsAdd('');
      setObservations('');
      setPrescription('');
      setRemarks('');
      setInternalIcd('');
      setInternalMargin('');
      setInternalNotes('');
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
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[11px] font-mono text-teal-400 font-semibold">
              {patient.id} — {patient.name}
            </span>
            <h3 className="text-sm font-bold flex items-center gap-1.5 mt-0.5">
              <Eye className="w-4 h-4 text-sky-400" />
              New Eye Examination &amp; Rx
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 overflow-y-auto space-y-3.5 text-xs custom-scrollbar">
            {/* Doctor & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Attending Doctor *
                  </label>
                  <span className="text-[10px] font-semibold text-sky-700 flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Admin Chosen
                  </span>
                </div>
                <select
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.fullName}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Examination Date *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white font-mono"
                />
              </div>
            </div>

            {/* OD / OS Refraction Power Grid */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Glasses className="w-3.5 h-3.5 text-sky-600" />
                  Refraction Power (OD &amp; OS)
                </label>
                <span className="text-[10px] text-slate-500">OD = Right Eye, OS = Left Eye</span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-center border-collapse text-xs">
                  <thead className="bg-slate-100 text-slate-600 font-bold text-[11px]">
                    <tr>
                      <th className="p-1.5 text-left pl-2">Eye</th>
                      <th className="p-1.5">SPH</th>
                      <th className="p-1.5">CYL</th>
                      <th className="p-1.5">AXIS</th>
                      <th className="p-1.5">ADD</th>
                      <th className="p-1.5">VA (Dist/Near)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white font-mono">
                    <tr>
                      <td className="p-1.5 font-sans font-bold text-sky-700 text-left pl-2 bg-sky-50/50 whitespace-nowrap">
                        OD (Right)
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="-1.25"
                          value={odSph}
                          onChange={(e) => setOdSph(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="-0.50"
                          value={odCyl}
                          onChange={(e) => setOdCyl(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="90°"
                          value={odAxis}
                          onChange={(e) => setOdAxis(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="+1.75"
                          value={odAdd}
                          onChange={(e) => setOdAdd(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="6/6, N6"
                          value={odVa}
                          onChange={(e) => setOdVa(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="p-1.5 font-sans font-bold text-teal-700 text-left pl-2 bg-teal-50/50 whitespace-nowrap">
                        OS (Left)
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="-1.00"
                          value={osSph}
                          onChange={(e) => setOsSph(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="-0.25"
                          value={osCyl}
                          onChange={(e) => setOsCyl(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="180°"
                          value={osAxis}
                          onChange={(e) => setOsAxis(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="+1.75"
                          value={osAdd}
                          onChange={(e) => setOsAdd(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          placeholder="6/6, N6"
                          value={osVa}
                          onChange={(e) => setOsVa(e.target.value)}
                          className="w-full text-center border border-slate-200 rounded p-1 text-xs"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600 px-1">
                <span className="font-medium">Pupillary Distance (PD):</span>
                <input
                  type="text"
                  placeholder="e.g. 63 mm"
                  value={pd}
                  onChange={(e) => setPd(e.target.value)}
                  className="border border-slate-300 rounded px-2 py-0.5 text-xs w-28 text-center font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Clinical Observations &amp; Treatment Details
              </label>
              <input
                type="text"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="e.g. Astigmatic correction, Anti-reflective blue cut lens recommended"
                className="w-full border border-slate-300 rounded-lg p-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Optical Prescription &amp; Drops
              </label>
              <textarea
                rows={2}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="e.g. Progressive Blue-Cut Lenses, Refresh Tears 0.5% (1 drop TID)"
                className="w-full border border-slate-300 rounded-lg p-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Next Visit Date
                </label>
                <input
                  type="date"
                  value={nextVisit}
                  onChange={(e) => setNextVisit(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Follow-up after 6 mos"
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            {/* Confidential Doctor/Admin Fields */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span className="font-bold text-amber-900 text-xs">
                    Internal Doctor &amp; Admin Confidential Fields
                  </span>
                </div>
                <span className="text-[10px] font-bold text-amber-800">Admin/Doctor Eyes Only</span>
              </div>
              <p className="text-[11px] text-amber-800/90 leading-snug">
                Exported to Admin/Doctor Excel (.xlsx). Strictly hidden from customer printouts and patient Rx slips.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    ICD-10 Diagnostic Code
                  </label>
                  <input
                    type="text"
                    value={internalIcd}
                    onChange={(e) => setInternalIcd(e.target.value)}
                    placeholder="e.g. H52.2 (Astigmatism)"
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    Lens Cost &amp; Internal Margin
                  </label>
                  <input
                    type="text"
                    value={internalMargin}
                    onChange={(e) => setInternalMargin(e.target.value)}
                    placeholder="e.g. Cost: ₹1,200 | Sale: ₹3,200"
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                  Private Clinical &amp; Commercial Notes (Internal Only)
                </label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="e.g. Lens supplier batch #B42, patient sensitive to high cylinder change."
                  className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Treatment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
