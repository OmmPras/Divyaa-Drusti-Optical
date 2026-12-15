import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  Server,
  Plug,
  Lock,
  PieChart,
  Sliders,
  Code2,
  Mail,
  ClipboardList,
  Send,
  CheckCircle2,
  User,
  Phone,
  Zap,
} from 'lucide-react';
import type { AuditLogEntry, CookiePreferences, Patient } from '../../types';

export const AuditLogsModal: React.FC<{
  open: boolean;
  logs: AuditLogEntry[];
  onClose: () => void;
}> = ({ open, logs, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold">System Security &amp; Audit Log</h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3 text-xs bg-slate-50 border-b border-slate-200 text-slate-600">
          Role-based activity monitoring, CSRF token verification, and data mutation trails.
        </div>
        <div className="p-3 overflow-y-auto space-y-2 text-xs divide-y divide-slate-100 flex-1 custom-scrollbar">
          {logs.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No security logs recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="py-2 first:pt-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700 text-[11px]">{log.action}</span>
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums">{log.timestamp}</span>
                </div>
                <p className="text-slate-700 text-xs mt-0.5">{log.details}</p>
                <span className="text-[10px] text-slate-400">By: {log.actor}</span>
              </div>
            ))
          )}
        </div>
        <div className="p-2.5 bg-slate-100 border-t border-slate-200 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const ApiConfigModal: React.FC<{
  open: boolean;
  apiBaseUrl: string;
  isOnline: boolean;
  onClose: () => void;
  onTestAndSave: (url: string) => Promise<void>;
}> = ({ open, apiBaseUrl, isOnline, onClose, onTestAndSave }) => {
  const [url, setUrl] = useState(apiBaseUrl);
  const [testing, setTesting] = useState(false);

  React.useEffect(() => {
    if (open) {
      setUrl(apiBaseUrl);
    }
  }, [open, apiBaseUrl]);

  if (!open) return null;

  const handleAction = async (closeAfter: boolean) => {
    setTesting(true);
    try {
      await onTestAndSave(url.trim() || '/api');
      if (closeAfter) onClose();
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-[95%] sm:w-full max-w-md overflow-hidden">
        <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold">Backend REST API Configuration</h3>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="font-semibold text-slate-700">Connection Status:</span>
            <span
              className={`font-mono font-bold text-[11px] ${
                isOnline ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {isOnline ? 'Online (Backend Synced)' : 'Offline (Local Fallback)'}
            </span>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              API Base URL (Express Clinic Server)
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="/api"
              className="w-full text-xs border border-slate-300 rounded-lg p-2.5 font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Uses <code className="bg-slate-100 px-1 rounded">credentials: &apos;include&apos;</code> &amp;{' '}
              <code className="bg-slate-100 px-1 rounded">X-CSRF-Token</code> headers.
            </p>
          </div>
        </div>
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={testing}
            onClick={() => handleAction(false)}
            className="px-3.5 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <Plug className="w-3.5 h-3.5" /> {testing ? 'Testing...' : 'Test Connection'}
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
              disabled={testing}
              onClick={() => handleAction(true)}
              className="px-4 py-2 text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-sm cursor-pointer"
            >
              Save &amp; Sync
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CookieSettingsModal: React.FC<{
  open: boolean;
  prefs: CookiePreferences;
  onClose: () => void;
  onSave: (prefs: CookiePreferences) => void;
}> = ({ open, prefs, onClose, onSave }) => {
  const [analytics, setAnalytics] = useState(prefs.analytics);
  const [functional, setFunctional] = useState(prefs.functional);

  React.useEffect(() => {
    if (open) {
      setAnalytics(prefs.analytics);
      setFunctional(prefs.functional);
    }
  }, [open, prefs.analytics, prefs.functional]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Cookie &amp; Data Privacy Settings</h3>
              <p className="text-[10px] text-teal-300">
                DPDP Act (India) &amp; HIPAA Compliant Session Governance
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 text-xs custom-scrollbar">
          <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <h4 className="font-bold text-slate-800">Strictly Necessary Clinical Cookies</h4>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-700">ALWAYS ACTIVE</span>
            </div>
            <p className="text-[11px] text-slate-500">
              CSRF defense, active prescribing doctor session, and patient record protection. Cannot be disabled.
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-3 bg-white flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <PieChart className="w-3.5 h-3.5 text-sky-600" />
                <h4 className="font-bold text-slate-800">Clinical Audit &amp; Diagnostic Telemetry</h4>
              </div>
              <p className="text-[11px] text-slate-500">
                Excel report generation speed and API latency diagnostics.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="accent-emerald-600 w-4 h-4 mt-1 cursor-pointer"
            />
          </div>

          <div className="border border-slate-200 rounded-xl p-3 bg-white flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                <h4 className="font-bold text-slate-800">Preferences &amp; UI Customization</h4>
              </div>
              <p className="text-[11px] text-slate-500">
                Preserves directory filter choices and clinic terminal preferences.
              </p>
            </div>
            <input
              type="checkbox"
              checked={functional}
              onChange={(e) => setFunctional(e.target.checked)}
              className="accent-emerald-600 w-4 h-4 mt-1 cursor-pointer"
            />
          </div>
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onSave({ necessary: true, analytics: false, functional: false, timestamp: new Date().toISOString() });
              onClose();
            }}
            className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Reject Non-Essential
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave({ necessary: true, analytics, functional, timestamp: new Date().toISOString() });
                onClose();
              }}
              className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeveloperPortfolioModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSubmitInquiry: (payload: {
    name: string;
    email: string;
    phone: string;
    type: string;
    budget: string;
    timeline: string;
    message: string;
  }) => Promise<void>;
  onShowToast: (msg: string, ok?: boolean) => void;
}> = ({ open, onClose, onSubmitInquiry, onShowToast }) => {
  const [theme, setTheme] = useState<'cyber_cyan' | 'emerald_clinic' | 'violet_studio' | 'midnight_slate'>('cyber_cyan');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState('clinic_portal');
  const [budget, setBudget] = useState('tier2');
  const [timeline, setTimeline] = useState('standard');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const headerClass =
    theme === 'emerald_clinic'
      ? 'from-slate-900 via-teal-950 to-emerald-900 border-emerald-400'
      : theme === 'violet_studio'
      ? 'from-slate-900 via-indigo-950 to-slate-900 border-indigo-400'
      : theme === 'midnight_slate'
      ? 'from-slate-900 via-slate-900 to-slate-800 border-slate-600'
      : 'from-slate-900 via-sky-950 to-teal-900 border-teal-500/40';

  const copyEmail = () => {
    navigator.clipboard?.writeText('omm.developer@divyadrusti.in');
    onShowToast('Copied developer email: omm.developer@divyadrusti.in');
  };

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await onSubmitInquiry({ name, email, phone, type, budget, timeline, message });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setTimeout(() => setSent(false), 3500);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        <div className={`bg-gradient-to-r ${headerClass} text-white p-4 flex items-center justify-between shrink-0 border-b-2`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 text-white flex items-center justify-center shadow-md shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold">Developer Portfolio &amp; Engineering Hub</h3>
              <p className="text-xs text-sky-200 mt-0.5">Divya Drusti Opticals · Lead Systems Engineer</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs custom-scrollbar bg-slate-50/50">
          {/* Theme Accent Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-teal-600" /> Theme Accent:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'cyber_cyan', label: 'Cyber Cyan' },
                  { id: 'emerald_clinic', label: 'Emerald Clinic' },
                  { id: 'violet_studio', label: 'Violet Studio' },
                  { id: 'midnight_slate', label: 'Midnight' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    onShowToast(`Theme switched to ${t.label}`);
                  }}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border transition cursor-pointer ${
                    theme === t.id
                      ? 'border-sky-500 bg-sky-50 text-sky-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Profile */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 text-white flex items-center justify-center text-xl font-extrabold shrink-0">
              O
            </div>
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900">Omm</h4>
                <span className="text-[10px] font-mono font-bold text-sky-700">Full-Stack Architect</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                Health-Tech &amp; Enterprise Optical Systems Engineer
              </p>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Crafting resilient clinical workflows, optometry electronic health records, and low-latency desktop &amp; mobile interfaces.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-950 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-600" /> Official Contact
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-700">Verified Developer</span>
            </div>
            <div className="bg-white rounded-lg p-2.5 border border-sky-200/80 flex items-center justify-between gap-2">
              <a
                href="mailto:omm.developer@divyadrusti.in"
                className="text-xs font-mono font-bold text-sky-800 underline truncate"
              >
                omm.developer@divyadrusti.in
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-md font-bold text-[10px] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <ClipboardList className="w-3 h-3" /> Copy
              </button>
            </div>
          </div>

          {/* Inquiry Form */}
          <form onSubmit={handleInquiry} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900">Send an Inquiry / Project Request</h4>
              <span className="text-[10px] font-mono font-bold text-sky-700 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-500" /> Avg reply &lt; 24h
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name / Organization *"
                  className="w-full border border-slate-300 rounded-lg pl-8 pr-2.5 py-2 text-xs"
                />
                <User className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              </div>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="w-full border border-slate-300 rounded-lg pl-8 pr-2.5 py-2 text-xs"
                />
                <Mail className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (Optional)"
                  className="w-full border border-slate-300 rounded-lg pl-8 pr-2.5 py-2 text-xs"
                />
                <Phone className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              </div>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
              >
                <option value="clinic_portal">Clinic / Medical Portal</option>
                <option value="custom_webapp">Custom Web App</option>
                <option value="fullstack_dev">Full-Stack Development</option>
                <option value="consultation_audit">Consultation / Audit</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
              >
                <option value="tier1">&lt; ₹50,000 / $600</option>
                <option value="tier2">₹50,000 - ₹2,00,000</option>
                <option value="tier3">₹2,00,000+ (Enterprise)</option>
              </select>
              <select
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
              >
                <option value="urgent">Urgent (&lt; 2 weeks)</option>
                <option value="standard">1 - 4 Weeks</option>
                <option value="roadmap">Ongoing / Long-Term</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your requirements, timeline, or inquiry..."
              className="w-full border border-slate-300 rounded-lg p-2 text-xs"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={sending}
                className={`px-4 py-2 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                  sent ? 'bg-emerald-600' : 'bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700'
                }`}
              >
                {sent ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sent Successfully!
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Inquiry'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const PrintableArea: React.FC<{
  patient: Patient | undefined;
  activeDoctorFullName: string;
}> = ({ patient, activeDoctorFullName }) => {
  if (!patient) return null;
  const latest =
    patient.treatments && patient.treatments.length > 0
      ? patient.treatments[patient.treatments.length - 1]
      : undefined;

  return (
    <div id="printableArea" className="hidden p-8 font-sans bg-white text-slate-900">
      <div className="border-b-2 border-sky-800 pb-4 mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-sky-900 tracking-tight">DIVYA DRUSTI OPTICALS</h1>
          <p className="text-xs text-slate-600 font-medium">Complete Eye Care &amp; Vision Refraction Centre</p>
          <p className="text-[10px] text-slate-500 font-mono">
            CEA/OPT-DL/2024/09842 · ABDM: HP-NDHM-90218 · SOC-KA-4412
          </p>
        </div>
        <div className="text-right">
          <div className="border-2 border-sky-800 text-sky-800 font-mono font-bold px-3 py-1 text-sm rounded">
            {patient.id}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            Printed: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 grid grid-cols-2 gap-3 text-xs">
        <div>
          <strong>Patient Name:</strong> {patient.name}
        </div>
        <div>
          <strong>Age / Gender:</strong> {patient.age} Yrs / {patient.gender}
        </div>
        <div>
          <strong>Mobile:</strong> +91 {patient.mobile}
        </div>
        <div>
          <strong>Registration Date:</strong> {patient.regDate}
        </div>
        <div className="col-span-2">
          <strong>Address:</strong> {patient.address || 'Local Clinic Walk-in'}
        </div>
      </div>

      <h3 className="text-sm font-bold text-sky-900 mb-2 border-b border-slate-200 pb-1">
        REFRACTION EXAMINATION &amp; PRESCRIPTION
      </h3>
      <table className="w-full border-collapse border border-slate-300 text-xs text-center mb-4 font-mono">
        <thead className="bg-slate-100 font-bold font-sans">
          <tr>
            <th className="border border-slate-300 p-2 text-left">Eye</th>
            <th className="border border-slate-300 p-2">SPH</th>
            <th className="border border-slate-300 p-2">CYL</th>
            <th className="border border-slate-300 p-2">AXIS</th>
            <th className="border border-slate-300 p-2">ADD</th>
            <th className="border border-slate-300 p-2">VA (D/N)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-slate-300 p-2 font-bold text-left bg-slate-50 font-sans">Right Eye (OD)</td>
            <td className="border border-slate-300 p-2">{latest?.od?.sph || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.od?.cyl || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.od?.axis || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.od?.add || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.od?.va || '6/6'}</td>
          </tr>
          <tr>
            <td className="border border-slate-300 p-2 font-bold text-left bg-slate-50 font-sans">Left Eye (OS)</td>
            <td className="border border-slate-300 p-2">{latest?.os?.sph || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.os?.cyl || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.os?.axis || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.os?.add || '-'}</td>
            <td className="border border-slate-300 p-2">{latest?.os?.va || '6/6'}</td>
          </tr>
        </tbody>
      </table>

      <div className="text-xs space-y-2 mb-6">
        <div>
          <strong>Pupillary Distance (PD):</strong> {latest?.pd || '63 mm'}
        </div>
        <div>
          <strong>Clinical Findings:</strong> {latest?.details || 'Registered patient'}
        </div>
        <div>
          <strong>Advice &amp; Prescription:</strong> {latest?.prescription || 'Corrective optical lenses'}
        </div>
        <div>
          <strong>Next Review Visit:</strong> {latest?.nextVisitDate || '6 months from today'}
        </div>
      </div>

      <div className="pt-10 flex justify-between text-xs border-t border-slate-300">
        <div>
          <p className="font-bold text-slate-700">Dispensing Optician Signature</p>
          <p className="text-[10px] text-slate-400 mt-6">Divya Drusti Opticals Staff</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-slate-800">{latest?.doctorName || activeDoctorFullName}</p>
          <p className="text-[10px] text-slate-400 mt-6">Optometrist &amp; Contact Lens Specialist</p>
        </div>
      </div>
    </div>
  );
};
