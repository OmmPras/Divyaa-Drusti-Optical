import React from 'react';
import {
  User,
  Phone,
  Printer,
  FileSpreadsheet,
  Plus,
  History,
  Receipt,
  Lock,
  Stethoscope,
  CheckCircle2,
  ClipboardPlus,
  Mail,
} from 'lucide-react';
import type { ClinicUser, DoctorProfile, Patient, TreatmentRecord } from '../types';

interface PatientProfileViewProps {
  patient: Patient | undefined;
  patients: Patient[];
  currentUser: ClinicUser;
  activeDoctorFullName: string;
  doctors: DoctorProfile[];
  onSelectPatientId: (id: string) => void;
  onOpenAddTreatment: () => void;
  onOpenRxReceipt: (treatment?: TreatmentRecord) => void;
  onPrintReport: () => void;
  onExportSingleExcel: (patient: Patient) => void;
  onDispatchReportNow: () => void;
  onShowToast: (msg: string, ok?: boolean) => void;
}

export const PatientProfileView: React.FC<PatientProfileViewProps> = ({
  patient,
  patients,
  currentUser,
  activeDoctorFullName,
  doctors,
  onSelectPatientId,
  onOpenAddTreatment,
  onOpenRxReceipt,
  onPrintReport,
  onExportSingleExcel,
  onDispatchReportNow,
  onShowToast,
}) => {
  if (!patient) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="text-sm font-semibold text-slate-600">Select a patient from the directory to view their profile and refraction history.</p>
      </div>
    );
  }

  const canEditClinical = currentUser.role === 'admin' || currentUser.role === 'doctor';
  const activeDoc = doctors.find((d) => activeDoctorFullName.includes(d.name)) || doctors[0];
  const visitsCount = patient.treatments ? patient.treatments.length : 0;

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Patient Header Card + Add Exam CTA + Dispatch Card */}
        <div className="lg:col-span-1 space-y-4">
          {/* Patient Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Active Patient Record
            </label>
            <select
              value={patient.id}
              onChange={(e) => onSelectPatientId(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-slate-50 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {p.name} ({p.age} {p.gender[0]})
                </option>
              ))}
            </select>
          </div>

          {/* Patient Info Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold border border-sky-200 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="bg-sky-600 text-white font-mono font-bold text-xs px-2 py-0.5 rounded-md">
                      {patient.id}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {patient.gender}, {patient.age} yrs
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-1 truncate">{patient.name}</h2>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5 font-mono">
                    <Phone className="w-3 h-3 text-slate-400" /> +91 {patient.mobile}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div>
                <span className="text-slate-400 font-medium">Registered:</span>{' '}
                <span className="font-mono font-medium text-slate-800">{patient.regDate}</span>
              </div>
              <div className="truncate">
                <span className="text-slate-400 font-medium">Reg By:</span>{' '}
                <span className="font-medium text-slate-800">{patient.registeredBy}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 font-medium">Address:</span>{' '}
                <span className="text-slate-700">{patient.address || 'Address not provided'}</span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onOpenRxReceipt(patient.treatments[patient.treatments.length - 1])}
                className="bg-sky-50 hover:bg-sky-100 text-sky-800 text-[11px] font-bold py-2 px-2 rounded-lg flex items-center justify-center gap-1 border border-sky-200 transition cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5 text-sky-600" /> Rx Receipt
              </button>
              <button
                type="button"
                onClick={onPrintReport}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold py-2 px-2 rounded-lg flex items-center justify-center gap-1 border border-slate-200 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-sky-600" /> Print
              </button>
              <button
                type="button"
                onClick={() => onExportSingleExcel(patient)}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold py-2 px-2 rounded-lg flex items-center justify-center gap-1 border border-emerald-200 transition cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> .xlsx
              </button>
            </div>
          </div>

          {/* Add New Treatment CTA */}
          <div className="bg-gradient-to-r from-teal-600 to-sky-700 rounded-xl p-3.5 text-white flex items-center justify-between gap-3 shadow-sm">
            <div>
              <h4 className="text-xs font-bold">New Visit / Eye Checkup</h4>
              <p className="text-[11px] text-teal-100">
                Adds subsequent visit without altering past visits
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!canEditClinical) {
                  onShowToast('Read-only role: Switch to Admin or Doctor to record examinations.', false);
                  return;
                }
                onOpenAddTreatment();
              }}
              className="bg-white text-teal-800 hover:bg-teal-50 px-3 py-2 rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {canEditClinical ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              Add Exam
            </button>
          </div>

          {/* Assigned Doctor Auto-Routing Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Doctor Report Dispatch</span>
              <span className="text-[10px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Synced
              </span>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-sky-900 uppercase tracking-wider mb-1">
                <Stethoscope className="w-3 h-3 text-sky-600" />
                Auto-Routed to Assigned Doctor
              </div>
              <p className="font-bold text-slate-900">{activeDoc?.name || 'Dr. Rajesh Sharma'}</p>
              <p className="text-[11px] font-mono text-sky-700">{activeDoc?.email || 'dr.sharma@divyadrusti.in'}</p>
            </div>
            <button
              type="button"
              onClick={onDispatchReportNow}
              className="w-full py-2 px-3 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" /> Dispatch to Assigned Doctor Now
            </button>
          </div>
        </div>

        {/* Right Column: Treatment & Refraction History Timeline */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-sky-600" />
              Treatment &amp; Refraction History
            </h3>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {visitsCount} Visit{visitsCount === 1 ? '' : 's'} Recorded
            </span>
          </div>

          {visitsCount === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
              <ClipboardPlus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No eye examinations recorded yet.</p>
              <p className="mt-1">Click &quot;Add Exam&quot; on the left panel to create the first treatment visit.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {patient.treatments.map((trt, idx) => (
                <div
                  key={trt.visitId}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-bold px-2 py-0.5 rounded-md tabular-nums">
                        Visit #{idx + 1}
                      </span>
                      <span className="text-xs font-bold font-mono text-slate-800">{trt.date}</span>
                      {trt.rxNumber && (
                        <span className="text-[11px] font-mono text-slate-400">· {trt.rxNumber}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500 font-medium">
                        Examined by: <strong className="text-slate-700">{trt.doctorName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenRxReceipt(trt)}
                        className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Receipt className="w-3 h-3" /> Official Rx &amp; Invoice
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">
                    <span className="text-slate-400 font-semibold">Details:</span>{' '}
                    {trt.details || 'General Refraction & Vision Checkup'}
                  </p>

                  {/* OD / OS Refraction Grid */}
                  <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 overflow-x-auto">
                    <table className="w-full text-center text-xs">
                      <thead>
                        <tr className="text-slate-500 font-semibold border-b border-slate-200 text-[11px]">
                          <th className="text-left pb-1.5 pl-1">Eye</th>
                          <th className="pb-1.5">SPH</th>
                          <th className="pb-1.5">CYL</th>
                          <th className="pb-1.5">AXIS</th>
                          <th className="pb-1.5">ADD</th>
                          <th className="pb-1.5">VA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                        <tr>
                          <td className="text-left font-sans font-bold text-sky-700 py-1.5 pl-1">OD (Right)</td>
                          <td>{trt.od?.sph || '-'}</td>
                          <td>{trt.od?.cyl || '-'}</td>
                          <td>{trt.od?.axis || '-'}</td>
                          <td>{trt.od?.add || '-'}</td>
                          <td>{trt.od?.va || '6/6'}</td>
                        </tr>
                        <tr>
                          <td className="text-left font-sans font-bold text-teal-700 py-1.5 pl-1">OS (Left)</td>
                          <td>{trt.os?.sph || '-'}</td>
                          <td>{trt.os?.cyl || '-'}</td>
                          <td>{trt.os?.axis || '-'}</td>
                          <td>{trt.os?.add || '-'}</td>
                          <td>{trt.os?.va || '6/6'}</td>
                        </tr>
                      </tbody>
                    </table>
                    {trt.pd && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-200 text-[11px] text-slate-500 text-right font-mono">
                        Pupillary Distance (PD): <strong className="text-slate-800">{trt.pd}</strong>
                      </div>
                    )}
                  </div>

                  <div className="text-xs space-y-1 bg-sky-50/50 p-2.5 rounded-lg border border-sky-100">
                    <div>
                      <span className="font-bold text-sky-900">Rx / Lenses:</span>{' '}
                      <span className="text-slate-700">{trt.prescription || 'Standard single vision'}</span>
                    </div>
                    {trt.nextVisitDate && (
                      <div>
                        <span className="font-bold text-teal-900">Next Follow-Up:</span>{' '}
                        <span className="text-slate-700 font-mono font-medium">{trt.nextVisitDate}</span>
                      </div>
                    )}
                    {trt.remarks && (
                      <div>
                        <span className="font-bold text-slate-500">Remarks:</span>{' '}
                        <span className="text-slate-600">{trt.remarks}</span>
                      </div>
                    )}
                  </div>

                  {/* Confidential Admin/Doctor Notes */}
                  {canEditClinical && (trt.internalIcd || trt.internalMargin || trt.internalNotes) && (
                    <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-[11px] space-y-1">
                      <div className="flex items-center justify-between font-bold text-amber-900">
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Internal Doctor &amp; Admin Record
                        </span>
                        <span className="text-[10px] font-mono text-amber-800">Hidden from Patient Printouts</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-amber-900">
                        {trt.internalIcd && (
                          <div>
                            <strong>ICD-10:</strong> <span className="font-mono">{trt.internalIcd}</span>
                          </div>
                        )}
                        {trt.internalMargin && (
                          <div>
                            <strong>Margin:</strong> <span className="font-mono">{trt.internalMargin}</span>
                          </div>
                        )}
                      </div>
                      {trt.internalNotes && (
                        <p className="text-amber-800">
                          <strong>Notes:</strong> {trt.internalNotes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
