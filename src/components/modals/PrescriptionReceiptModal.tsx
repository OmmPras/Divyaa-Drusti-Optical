import React, { useState } from 'react';
import {
  Receipt,
  Printer,
  Download,
  Mail,
  X,
  Glasses,
  Pill,
  FileSpreadsheet,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Code2,
  ArrowUpRight,
} from 'lucide-react';
import type { Patient, TreatmentRecord } from '../../types';
import { downloadTallyXml, downloadZohoBooksXml } from '../../utils/exportUtils';

interface PrescriptionReceiptModalProps {
  open: boolean;
  patient: Patient | undefined;
  treatment: TreatmentRecord | undefined;
  activeDoctorFullName: string;
  onClose: () => void;
  onDispatchRxCopy: (rxNumber: string) => void;
  onOpenPortfolio: () => void;
  onShowToast: (msg: string, ok?: boolean) => void;
}

type RxFormat = 'combined' | 'rx_only' | 'thermal';

export const PrescriptionReceiptModal: React.FC<PrescriptionReceiptModalProps> = ({
  open,
  patient,
  treatment,
  activeDoctorFullName,
  onClose,
  onDispatchRxCopy,
  onOpenPortfolio,
  onShowToast,
}) => {
  const [format, setFormat] = useState<RxFormat>('combined');

  if (!open || !patient) return null;

  const activeTrt =
    treatment ||
    (patient.treatments && patient.treatments.length > 0
      ? patient.treatments[patient.treatments.length - 1]
      : undefined);

  const rxNumber = activeTrt?.rxNumber || `RX-2026-${patient.id}-A`;
  const invoiceNumber = activeTrt?.invoiceNumber || 'INV-2026-0842';
  const examDate = activeTrt?.date || patient.regDate;
  const docDisplay = activeTrt?.doctorName || activeDoctorFullName;
  const shortDoc = docDisplay.split(',')[0].trim();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Top Green Format Switcher Bar */}
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/20 text-white text-[11px] font-mono px-2 py-0.5 rounded flex items-center gap-1">
              <Receipt className="w-3 h-3" /> {rxNumber}
            </span>
            <span className="text-xs flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" /> ABDM &amp; Optometry Verified Rx Ready
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center bg-emerald-700/80 rounded-lg p-0.5 border border-emerald-400/40 text-[11px]">
              <button
                type="button"
                onClick={() => setFormat('combined')}
                className={`px-2 py-1 rounded transition cursor-pointer ${
                  format === 'combined'
                    ? 'bg-white text-emerald-800 font-bold shadow-xs'
                    : 'text-emerald-100 hover:text-white font-medium'
                }`}
              >
                Rx + Tax Invoice
              </button>
              <button
                type="button"
                onClick={() => setFormat('rx_only')}
                className={`px-2 py-1 rounded transition cursor-pointer ${
                  format === 'rx_only'
                    ? 'bg-white text-emerald-800 font-bold shadow-xs'
                    : 'text-emerald-100 hover:text-white font-medium'
                }`}
              >
                Standard Rx Only
              </button>
              <button
                type="button"
                onClick={() => setFormat('thermal')}
                className={`px-2 py-1 rounded transition cursor-pointer ${
                  format === 'thermal'
                    ? 'bg-white text-emerald-800 font-bold shadow-xs'
                    : 'text-emerald-100 hover:text-white font-medium'
                }`}
              >
                Thermal (80mm)
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="bg-white hover:bg-emerald-50 text-emerald-800 px-3 py-1 rounded-lg text-xs font-extrabold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-600" /> Print / PDF
            </button>
          </div>
        </div>

        {/* Main Header */}
        <div className="bg-gradient-to-r from-sky-800 via-sky-900 to-teal-900 text-white p-4 flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-teal-300 shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">
                Official Patient Prescription Receipt
              </h3>
              <p className="text-xs text-sky-200 mt-0.5 truncate">
                Divya Drusti Opticals · CEA Reg: CEA/OPT-DL/2024/09842
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDispatchRxCopy(rxNumber)}
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dispatch to Doctor</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs custom-scrollbar bg-slate-50/50">
          {/* Print Helper Note */}
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-bold text-sky-950">Print &amp; PDF Export Helper</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Choose Destination: <strong>Save as PDF</strong> in your print dialog or select your thermal/laser printer.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-sky-800 bg-white border border-sky-200 px-2.5 py-1 rounded-lg shrink-0">
              Routed to: {shortDoc}
            </span>
          </div>

          {/* Printable Card Preview */}
          <div
            className={`bg-white border-2 border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs mx-auto ${
              format === 'thermal' ? 'max-w-sm' : 'w-full'
            }`}
          >
            {/* Clinic Banner */}
            <div className="border-b-2 border-sky-800 pb-3 mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shrink-0">
                  <Glasses className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-xl font-extrabold text-sky-950 tracking-tight">
                    DIVYA DRUSTI OPTICALS
                  </h2>
                  <p className="text-[11px] text-slate-600 font-semibold">
                    Advanced Vision Care &amp; Certified Ophthalmic Dispensing Centre
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    CEA/OPT-DL/2024/09842 · SOC-KA-4412 · ABDM: HP-NDHM-90218
                  </p>
                </div>
              </div>
              <div className="sm:text-right shrink-0 bg-sky-50 p-2.5 rounded-xl border border-sky-200">
                <div className="text-[10px] font-bold text-sky-700 uppercase tracking-wider">
                  Prescription Receipt
                </div>
                <div className="text-sm font-extrabold font-mono text-sky-900 mt-0.5">
                  {rxNumber}
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">Date: {examDate}</div>
              </div>
            </div>

            {/* Patient Strip */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Patient ID</span>
                <span className="font-mono font-bold text-sky-700">{patient.id}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Patient Name</span>
                <span className="font-bold text-slate-900">{patient.name}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Age / Gender</span>
                <span className="font-medium text-slate-700">
                  {patient.age} Yrs / {patient.gender}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Mobile</span>
                <span className="font-mono font-medium text-slate-700">+91 {patient.mobile}</span>
              </div>
            </div>

            {/* Refraction Assessment */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Glasses className="w-3.5 h-3.5 text-sky-600" />
                  Spectacle Refraction Assessment (OD / OS)
                </h4>
                <span className="text-[11px] text-slate-500 font-mono">
                  PD: <strong className="text-slate-800">{activeTrt?.pd || '63 mm'}</strong>
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-center border-collapse text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold text-[11px]">
                    <tr>
                      <th className="p-2 text-left pl-3">Eye</th>
                      <th className="p-2">SPH</th>
                      <th className="p-2">CYL</th>
                      <th className="p-2">AXIS</th>
                      <th className="p-2">ADD</th>
                      <th className="p-2">VA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white font-mono tabular-nums">
                    <tr>
                      <td className="p-2 text-left pl-3 font-sans font-bold text-sky-700 bg-sky-50/50">
                        OD (Right)
                      </td>
                      <td className="p-2 font-bold">{activeTrt?.od?.sph || '-'}</td>
                      <td className="p-2 font-bold">{activeTrt?.od?.cyl || '-'}</td>
                      <td className="p-2">{activeTrt?.od?.axis || '-'}</td>
                      <td className="p-2 text-emerald-700 font-bold">{activeTrt?.od?.add || '-'}</td>
                      <td className="p-2">{activeTrt?.od?.va || '6/6'}</td>
                    </tr>
                    <tr>
                      <td className="p-2 text-left pl-3 font-sans font-bold text-teal-700 bg-teal-50/50">
                        OS (Left)
                      </td>
                      <td className="p-2 font-bold">{activeTrt?.os?.sph || '-'}</td>
                      <td className="p-2 font-bold">{activeTrt?.os?.cyl || '-'}</td>
                      <td className="p-2">{activeTrt?.os?.axis || '-'}</td>
                      <td className="p-2 text-emerald-700 font-bold">{activeTrt?.os?.add || '-'}</td>
                      <td className="p-2">{activeTrt?.os?.va || '6/6'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Prescribed Optical Lenses & Medications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3.5">
              <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
                <span className="text-[10px] font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-sky-200/80">
                  <Glasses className="w-3.5 h-3.5 text-sky-700" /> Prescribed Optical Lenses
                </span>
                <p className="text-xs font-bold text-slate-900 pt-0.5">
                  {activeTrt?.prescription || 'Progressive Anti-Glare Blue-Cut Lenses'}
                </p>
                <p className="text-[11px] text-slate-600">
                  Clinical Findings: {activeTrt?.details || 'Standard vision refraction'}
                </p>
              </div>
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3 space-y-1">
                <span className="text-[10px] font-bold text-teal-900 uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-teal-200/80">
                  <Pill className="w-3.5 h-3.5 text-teal-700" /> Follow-Up &amp; Advice
                </span>
                <p className="text-xs font-bold text-slate-900 pt-0.5">
                  Next Review: <span className="font-mono">{activeTrt?.nextVisitDate || '6 Months'}</span>
                </p>
                <p className="text-[11px] text-slate-600">
                  {activeTrt?.remarks || 'Continuous wear for distance & computer work.'}
                </p>
              </div>
            </div>

            {/* Tax Invoice Section (Shown in combined or thermal mode) */}
            {format !== 'rx_only' && (
              <div className="mt-3.5 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-gradient-to-r from-slate-900 to-sky-950 text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-tight">
                      Clinical Tax Invoice &amp; Dispensing Receipt
                    </h4>
                    <p className="text-[10px] text-slate-300 font-mono">
                      GSTIN: 29AAAAA0000A1Z5 · {invoiceNumber}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> PAID IN FULL
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">Invoice #</span>
                    <span className="font-mono font-bold text-slate-900">{invoiceNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">Date</span>
                    <span className="font-mono text-slate-800">{examDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold">Method</span>
                    <span className="font-medium text-slate-800 inline-flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-500" /> UPI / Card POS
                    </span>
                  </div>
                  <div>
                    <span className="text-emerald-700 block text-[9px] uppercase font-bold">POS Ref</span>
                    <span className="font-mono font-bold text-emerald-800">TXN99420815</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead className="bg-slate-100 text-slate-600 font-bold text-[10px] uppercase border-b border-slate-200">
                      <tr>
                        <th className="p-2 pl-3">Item Description</th>
                        <th className="p-2 text-center">HSN/SAC</th>
                        <th className="p-2 text-center">Qty</th>
                        <th className="p-2 text-right">Rate (₹)</th>
                        <th className="p-2 text-right">Disc (₹)</th>
                        <th className="p-2 text-right pr-3">Taxable (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      <tr>
                        <td className="p-2 pl-3 font-semibold text-slate-900">
                          Comprehensive Ophthalmic Eye Exam &amp; Refraction
                        </td>
                        <td className="p-2 text-center font-mono text-slate-600">999312</td>
                        <td className="p-2 text-center">1</td>
                        <td className="p-2 text-right font-mono">500.00</td>
                        <td className="p-2 text-right font-mono text-slate-400">0.00</td>
                        <td className="p-2 text-right pr-3 font-mono font-bold">500.00</td>
                      </tr>
                      <tr>
                        <td className="p-2 pl-3 font-semibold text-slate-900">
                          Progressive Anti-Glare Blue-Cut 1.61 Lenses
                        </td>
                        <td className="p-2 text-center font-mono text-slate-600">9001</td>
                        <td className="p-2 text-center">1 Pair</td>
                        <td className="p-2 text-right font-mono">3,800.00</td>
                        <td className="p-2 text-right font-mono text-emerald-600">-300.00</td>
                        <td className="p-2 text-right pr-3 font-mono font-bold">3,500.00</td>
                      </tr>
                      <tr>
                        <td className="p-2 pl-3 font-semibold text-slate-900">
                          Titanium Lightweight Frame - Matte Black [DD-FLX-902]
                        </td>
                        <td className="p-2 text-center font-mono text-slate-600">9003</td>
                        <td className="p-2 text-center">1</td>
                        <td className="p-2 text-right font-mono">2,200.00</td>
                        <td className="p-2 text-right font-mono text-emerald-600">-200.00</td>
                        <td className="p-2 text-right pr-3 font-mono font-bold">2,000.00</td>
                      </tr>
                      <tr>
                        <td className="p-2 pl-3 font-semibold text-slate-900">
                          Carboxymethylcellulose 0.5% Eye Drops 10ml
                        </td>
                        <td className="p-2 text-center font-mono text-slate-600">3004</td>
                        <td className="p-2 text-center">1</td>
                        <td className="p-2 text-right font-mono">250.00</td>
                        <td className="p-2 text-right font-mono text-slate-400">0.00</td>
                        <td className="p-2 text-right pr-3 font-mono font-bold">250.00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div className="text-[10px] text-slate-600 space-y-1">
                    <p>
                      Total in Words:{' '}
                      <strong className="text-slate-900">
                        INR Six Thousand Four Hundred and Forty Only
                      </strong>
                    </p>
                    <p>1-year manufacturer anti-reflective lens &amp; titanium frame warranty.</p>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-1 font-mono text-xs tabular-nums">
                    <div className="flex justify-between text-slate-600">
                      <span>Gross Subtotal:</span>
                      <span>₹6,250.00</span>
                    </div>
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Clinic Discount:</span>
                      <span>-₹500.00</span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>CGST (6%) + SGST (6%):</span>
                      <span>₹690.00</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-1 border-t-2 border-slate-800">
                      <span>Grand Total (Paid):</span>
                      <span className="text-sky-900">₹6,440.00</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Scannable QR & Digital Signature */}
            <div className="mt-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-white border border-slate-300 rounded-lg shrink-0">
                  <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none">
                    <rect width="100" height="100" fill="white" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M8 8H40V40H8V8ZM14 14V34H34V14H14Z" fill="#0369a1" />
                    <path d="M20 20H28V28H20V20Z" fill="#0369a1" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M60 8H92V40H60V8ZM66 14V34H86V14H66Z" fill="#0369a1" />
                    <path d="M72 20H80V28H72V20Z" fill="#0369a1" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M8 60H40V92H8V60ZM14 66V86H34V66H14Z" fill="#0369a1" />
                    <path d="M20 72H28V80H20V72Z" fill="#0369a1" />
                    <path
                      d="M48 8H54V22H48V8ZM48 26H54V34H48V26ZM48 38H54V54H48V38ZM8 48H22V54H8V48ZM26 48H34V54H26V48ZM38 48H44V54H38V48ZM60 48H68V54H60V48ZM74 48H92V54H74V48ZM60 60H66V66H60V60ZM70 60H76V72H70V60ZM82 60H92V66H82V60ZM60 76H66V92H60V76ZM70 78H78V84H70V78ZM82 72H88V82H82V72ZM82 86H92V92H82V86ZM48 64H54V76H48V64ZM48 82H54V92H48V82ZM28 64H34V70H28V64Z"
                      fill="#0369a1"
                    />
                  </svg>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 font-mono">
                    ABDM QR ACTIVE · #8921a-sha256
                  </span>
                  <h5 className="text-xs font-bold text-slate-900 mt-0.5">
                    Scan to Verify Digital Rx &amp; Clinic Credentials
                  </h5>
                  <p className="text-[10px] text-sky-700 font-mono">
                    https://verify.divyadrusti.gov.in/rx/{rxNumber}
                  </p>
                </div>
              </div>

              <div className="text-right text-xs shrink-0 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">
                  Authorized Signature
                </p>
                <p className="font-bold text-slate-900 mt-0.5">{shortDoc}</p>
                <p className="text-[10px] text-emerald-700 font-mono font-bold mt-0.5">
                  Digitally Signed &amp; Verified
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer with Accounting XML Exports */}
        <div className="p-3 sm:p-4 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>HIPAA &amp; Council Verified Rx</span>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={onOpenPortfolio}
              className="bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded font-bold text-[10px] flex items-center gap-1 cursor-pointer transition"
            >
              <Code2 className="w-3 h-3 text-sky-600" />
              Developed By Omm
              <ArrowUpRight className="w-2.5 h-2.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2 py-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase hidden sm:inline">
                Accounting XML:
              </span>
              <button
                type="button"
                onClick={() => {
                  downloadTallyXml(patient, invoiceNumber, examDate);
                  onShowToast(`Exported ${invoiceNumber} for Tally ERP`);
                }}
                className="px-2 py-1 text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md flex items-center gap-1 cursor-pointer"
              >
                <FileSpreadsheet className="w-3 h-3 text-emerald-600" /> Tally XML
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadZohoBooksXml(patient, invoiceNumber, examDate);
                  onShowToast(`Exported ${invoiceNumber} for Zoho Books`);
                }}
                className="px-2 py-1 text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-md flex items-center gap-1 cursor-pointer"
              >
                <FileSpreadsheet className="w-3 h-3 text-sky-600" /> Zoho XML
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
