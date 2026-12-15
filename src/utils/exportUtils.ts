import * as XLSX from 'xlsx';
import type { Patient } from '../types';

export function getNextPatientId(patients: Patient[]): string {
  let maxNum = 0;
  for (const p of patients) {
    if (p.id && p.id.startsWith('DD')) {
      const num = parseInt(p.id.replace('DD', ''), 10);
      if (!Number.isNaN(num) && num > maxNum) maxNum = num;
    }
  }
  return 'DD' + String(maxNum + 1).padStart(3, '0');
}

export function generateExcelRows(patientList: Patient[], includeInternalColumns: boolean): (string | number)[][] {
  const baseHeaders = [
    'Patient ID',
    'Patient Name',
    'Age',
    'Gender',
    'Mobile',
    'Registration Date',
    'Doctor Name',
    'Treatment Date',
    'Treatment Details',
    'Prescription',
    'Next Visit Date',
  ];

  const internalHeaders = [
    'Internal Clinical Notes',
    'ICD-10 Diagnosis Code',
    'Lens Cost & Margin',
    'Private Internal Remarks',
  ];

  const rows: (string | number)[][] = [
    includeInternalColumns ? [...baseHeaders, ...internalHeaders] : baseHeaders,
  ];

  for (const p of patientList) {
    if (!p.treatments || p.treatments.length === 0) {
      const row: (string | number)[] = [
        p.id,
        p.name,
        p.age,
        p.gender,
        p.mobile,
        p.regDate,
        p.registeredBy || 'Divya Drusti Staff',
        'Pending Checkup',
        'Registered - Awaiting Eye Exam',
        'N/A',
        'N/A',
      ];
      if (includeInternalColumns) {
        row.push('N/A', 'N/A', 'N/A', 'N/A');
      }
      rows.push(row);
    } else {
      for (const t of p.treatments) {
        const powerSummary = `${t.details} | OD(Sph:${t.od?.sph || ''},Cyl:${t.od?.cyl || ''},Axis:${t.od?.axis || ''},Add:${t.od?.add || ''}) OS(Sph:${t.os?.sph || ''},Cyl:${t.os?.cyl || ''},Axis:${t.os?.axis || ''},Add:${t.os?.add || ''})`;
        const row: (string | number)[] = [
          p.id,
          p.name,
          p.age,
          p.gender,
          p.mobile,
          p.regDate,
          t.doctorName || p.registeredBy,
          t.date,
          powerSummary,
          t.prescription || 'N/A',
          t.nextVisitDate || 'N/A',
        ];
        if (includeInternalColumns) {
          row.push(
            t.internalNotes || 'None',
            t.internalIcd || 'Unassigned',
            t.internalMargin || 'N/A',
            t.remarks || 'N/A'
          );
        }
        rows.push(row);
      }
    }
  }

  return rows;
}

export function exportPatientsWorkbook(
  patientList: Patient[],
  sheetName: string,
  fileName: string,
  includeInternalColumns: boolean
): void {
  const rows = generateExcelRows(patientList, includeInternalColumns);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}

export async function parseExcelPatientsFile(
  file: File,
  existingPatients: Patient[]
): Promise<{ imported: Patient[]; duplicateAdjusted: number }> {
  const buffer = await file.arrayBuffer();
  const data = new Uint8Array(buffer);
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const jsonRows = XLSX.utils.sheet_to_json<(string | number | undefined)[]>(worksheet, { header: 1 });

  if (jsonRows.length < 2) {
    throw new Error('Excel file is empty or missing data rows.');
  }

  const simulatedList = [...existingPatients];
  const imported: Patient[] = [];
  let duplicateAdjusted = 0;

  for (let i = 1; i < jsonRows.length; i++) {
    const row = jsonRows[i];
    if (!row || row.length === 0) continue;

    const id = (row[0] ?? '').toString().trim();
    const name = (row[1] ?? '').toString().trim();
    const age = parseInt((row[2] ?? '30').toString(), 10) || 30;
    const gender = (row[3] ?? 'Male').toString().trim() || 'Male';
    const mobile = (row[4] ?? '').toString().trim();
    const regDate = (row[5] ?? new Date().toISOString().substring(0, 10)).toString().trim();
    const docName = (row[6] ?? 'Dr. Sharma (Admin)').toString().trim();
    const treatDate = (row[7] ?? regDate).toString().trim();
    const treatDetails = (row[8] ?? 'Imported Checkup').toString().trim();
    const rx = (row[9] ?? 'Standard correction').toString().trim();
    const nextVisit = (row[10] ?? '').toString().trim();

    if (!name) continue;

    let finalId = id;
    if (!finalId || simulatedList.some((p) => p.id === finalId)) {
      duplicateAdjusted++;
      finalId = getNextPatientId(simulatedList);
    }

    const patient: Patient = {
      id: finalId,
      name,
      age,
      gender,
      dob: '',
      mobile: mobile || '9000000000',
      address: 'Imported from Excel',
      regDate,
      registeredBy: docName,
      treatments: [
        {
          visitId: 'TRT-' + Math.floor(200 + Math.random() * 800),
          date: treatDate,
          doctorName: docName,
          details: treatDetails,
          od: { sph: '-0.75', cyl: '0.00', axis: '-', add: '+1.50', va: '6/6' },
          os: { sph: '-0.75', cyl: '0.00', axis: '-', add: '+1.50', va: '6/6' },
          pd: '62 mm',
          prescription: rx,
          remarks: 'Imported Record',
          nextVisitDate: nextVisit,
        },
      ],
    };

    simulatedList.push(patient);
    imported.push(patient);
  }

  return { imported, duplicateAdjusted };
}

export function downloadTallyXml(patient: Patient, invoiceNumber: string, dateStr: string): void {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            <DATE>${dateStr.replace(/-/g, '')}</DATE>
            <VOUCHERNUMBER>${invoiceNumber}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${patient.name}</PARTYLEDGERNAME>
            <PARTYGSTIN>29AAAAA0000A1Z5</PARTYGSTIN>
            <NARRATION>UPI/POS Ref: TXN99420815 | Divya Drusti Opticals (${patient.id})</NARRATION>
            <ALLLEDGERENTRIES.LIST><LEDGERNAME>${patient.name}</LEDGERNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><AMOUNT>-6440.00</AMOUNT></ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST><LEDGERNAME>Optical Sales</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>5750.00</AMOUNT></ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST><LEDGERNAME>CGST @ 6%</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>345.00</AMOUNT></ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST><LEDGERNAME>SGST @ 6%</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>345.00</AMOUNT></ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
  triggerDownload(xml, `${invoiceNumber}_Tally.xml`, 'application/xml');
}

export function downloadZohoBooksXml(patient: Patient, invoiceNumber: string, dateStr: string): void {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<invoice>
  <invoice_number>${invoiceNumber}</invoice_number>
  <date>${dateStr}</date>
  <status>PAID</status>
  <customer>
    <patient_id>${patient.id}</patient_id>
    <name>${patient.name}</name>
    <gstin>29AAAAA0000A1Z5</gstin>
    <phone>+91 ${patient.mobile}</phone>
  </customer>
  <line_items>
    <item><name>Comprehensive Ophthalmic Eye Exam &amp; Refraction</name><hsn_or_sac>999312</hsn_or_sac><qty>1</qty><rate>500.00</rate><discount>0.00</discount><taxable_amount>500.00</taxable_amount></item>
    <item><name>Progressive Anti-Glare Blue-Cut 1.61 Index Lenses</name><hsn_or_sac>9001</hsn_or_sac><qty>1</qty><rate>3800.00</rate><discount>300.00</discount><taxable_amount>3500.00</taxable_amount></item>
    <item><name>Titanium Lightweight Frame - Matte Black [DD-FLX-902]</name><hsn_or_sac>9003</hsn_or_sac><qty>1</qty><rate>2200.00</rate><discount>200.00</discount><taxable_amount>2000.00</taxable_amount></item>
    <item><name>Carboxymethylcellulose 0.5% Lubricant Eye Drops 10ml</name><hsn_or_sac>3004</hsn_or_sac><qty>1</qty><rate>250.00</rate><discount>0.00</discount><taxable_amount>250.00</taxable_amount></item>
  </line_items>
  <taxes><cgst_6_percent>345.00</cgst_6_percent><sgst_6_percent>345.00</sgst_6_percent></taxes>
  <sub_total>5750.00</sub_total>
  <total>6440.00</total>
  <payment_reference>TXN99420815</payment_reference>
</invoice>`;
  triggerDownload(xml, `${invoiceNumber}_ZohoBooks.xml`, 'application/xml');
}

function triggerDownload(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
