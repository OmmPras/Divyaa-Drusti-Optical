import React, { useState } from 'react';
import { FileSpreadsheet, Search, Eye, Download, Lock, Receipt } from 'lucide-react';
import type { Patient } from '../types';

interface RecordsDirectoryViewProps {
  patients: Patient[];
  onExportAllExcel: () => void;
  onExportSingleExcel: (patient: Patient) => void;
  onViewPatient: (patientId: string) => void;
  onOpenRxReceipt: (patient: Patient) => void;
}

export const RecordsDirectoryView: React.FC<RecordsDirectoryViewProps> = ({
  patients,
  onExportAllExcel,
  onExportSingleExcel,
  onViewPatient,
  onOpenRxReceipt,
}) => {
  const [filterText, setFilterText] = useState('');

  const filtered = patients.filter((p) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      p.id.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.mobile.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  });

  return (
    <section className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">All Patient Records</h2>
            <p className="text-xs text-slate-500">Live Database search and Excel synchronization</p>
          </div>
          <button
            type="button"
            onClick={onExportAllExcel}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-sm transition self-start sm:self-auto cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export .xlsx
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-3">
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search by ID (e.g. DD001), name, or phone..."
            className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </div>

        {/* Table */}
        <div className="border border-slate-200 rounded-xl overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <th className="p-2.5 whitespace-nowrap">Patient ID</th>
                <th className="p-2.5 whitespace-nowrap">Name</th>
                <th className="p-2.5 whitespace-nowrap">Age / Sex</th>
                <th className="p-2.5 whitespace-nowrap">Mobile</th>
                <th className="p-2.5 whitespace-nowrap">Reg Date</th>
                <th className="p-2.5 whitespace-nowrap">Visits</th>
                <th className="p-2.5 whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const visitCount = p.treatments ? p.treatments.length : 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition">
                      <td className="p-2.5 font-mono font-bold text-sky-700 whitespace-nowrap">{p.id}</td>
                      <td className="p-2.5 font-semibold text-slate-800 whitespace-nowrap">{p.name}</td>
                      <td className="p-2.5 text-slate-500 whitespace-nowrap tabular-nums">
                        {p.age} / {p.gender}
                      </td>
                      <td className="p-2.5 text-slate-600 font-mono whitespace-nowrap">{p.mobile}</td>
                      <td className="p-2.5 text-slate-500 font-mono whitespace-nowrap tabular-nums">{p.regDate}</td>
                      <td className="p-2.5 whitespace-nowrap tabular-nums">
                        <span className="font-mono font-bold text-slate-700">{visitCount}</span>
                      </td>
                      <td className="p-2.5 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => onViewPatient(p.id)}
                          className="text-sky-600 hover:text-sky-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenRxReceipt(p)}
                          className="text-teal-700 hover:text-teal-900 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Open Prescription Receipt & Invoice"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Rx
                        </button>
                        <button
                          type="button"
                          onClick={() => onExportSingleExcel(p)}
                          className="text-emerald-600 hover:text-emerald-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Download Patient Excel"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Excel Spec Note */}
        <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-500 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-700">15-Column Master Excel Specification:</span>
            <span className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
              <Lock className="w-3 h-3" /> Includes 4 Doctor &amp; Admin Confidential Columns
            </span>
          </div>
          <p className="font-mono text-[10px] text-slate-600">
            <strong>Standard Patient Columns (1-11):</strong> Patient ID | Patient Name | Age | Gender | Mobile | Registration Date | Doctor Name | Treatment Date | Treatment Details | Prescription | Next Visit Date
          </p>
          <p className="font-mono text-[10px] text-amber-900 bg-amber-50 p-1.5 rounded border border-amber-200/70">
            <strong>Doctor &amp; Admin Internal Columns (12-15):</strong> Internal Clinical Notes | ICD-10 Diagnosis Code | Lens Cost &amp; Margin | Private Internal Remarks (Excluded from Patient Printouts)
          </p>
        </div>
      </div>
    </section>
  );
};
