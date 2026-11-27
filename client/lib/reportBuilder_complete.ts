import { print3Template } from './embeddedTemplates';
import { formatCents, formatPercent } from './money';

interface ReportData {
  patient: {
    ref: string;
    ownerName: string;
    phoneNumber: string;
    email: string;
    petName: string;
    petSpecies: string;
    petBreed: string;
    petGender: string;
    petDOB?: string;
    petWeight?: string | number;
    petNeutered: boolean;
    microchipId?: string;
    allergies?: string[];
    insurance?: string;
  };
  diagnosis?: Array<{
    id: string;
    date: string;
    diagnosis: string;
    issueType?: string;
    diagnosedBy: string;
    visitType?: string;
    reasonForVisit?: string;
    ownerNotes?: string;
    subjective?: {
      ownerReported?: string;
      duration?: string;
      behavioralChanges?: string;
      appetiteActivity?: string;
    };
    objective?: {
      examNotes?: string;
      vitals?: string;
      observableSigns?: string;
    };
    notes?: string;
    differentials?: string[];
    diagnosticCertainty?: string;
  }>;
  procedures?: Array<{
    id: string;
    date: string;
    category?: string;
    name: string;
    description?: string;
    performedBy?: string;
    followUpNotes?: string;
    clinicalNotes?: string;
  }>;
  prescriptions?: Array<{
    id: string;
    date: string;
    medication?: string;
    medications?: Array<{
      id: string;
      name: string;
      dosage?: string;
      frequency?: string;
      durationDays?: number;
      instructions?: string;
    }>;
    prescribedBy?: string;
    instructions?: string;
    status?: string;
  }>;
  vaccinations?: Array<{
    id: string;
    date: string;
    items?: Array<{
      vaccineId: string;
      vaccineName: string;
      quantity?: number;
      cost?: number;
    }>;
    category?: string;
    name?: string;
    manufacturer?: string;
    injectionSite?: string;
    administeredBy?: string;
    status?: string;
    total?: number;
  }>;
  deworming?: Array<{
    id: string;
    date: string;
    items?: Array<{
      productId: string;
      productName: string;
      quantity?: number;
      cost?: number;
    }>;
  }>;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function safeReplace(source: string, find: RegExp | string, replace: string): string {
  return source.replace(find as any, replace);
}

export interface ReportDataAppointment extends ReportData {
  appointments?: Array<{
    id: string;
    date: string;
    time?: string;
    type?: string;
    status?: string;
    assignedStaff?: string;
    notes?: string;
  }>;
}

export function buildAppointmentReportHtml(data: ReportDataAppointment): string {
  let html = print3Template;

  // Inject clinic info
  const clinic = (data as any).clinic || {};
  const clinicName = clinic.clinicName || clinic.name || 'Clinic Name';
  const clinicEmail = clinic.email || clinic.contactEmail || clinic.emailAddress || '';
  const clinicPhone = clinic.contactInfo || clinic.phone || clinic.phoneNumber || '';

  const clinicContact = [] as string[];
  if (clinicPhone) clinicContact.push(`📞 ${clinicPhone}`);
  if (clinicEmail) clinicContact.push(`✉️ ${clinicEmail}`);

  let clinicLogoUrl = '';
  if (clinic.photoUrl) {
    const url = clinic.photoUrl as string;
    if (url.startsWith('data:') || url.startsWith('data:image') || url.startsWith('iVBOR') || url.startsWith('/')) {
      clinicLogoUrl = url;
    } else {
      clinicLogoUrl = url;
    }
  }

  html = safeReplace(html, /<!-- CLINIC_LOGO_SRC -->/i, clinicLogoUrl);
  html = safeReplace(html, /<!-- CLINIC_NAME -->/i, clinicName);
  html = safeReplace(html, /<!-- CLINIC_CONTACT -->/i, clinicContact.join(' | ') || '');

  // Profile grid
  const profileGrid = `
    <div><span>Owner:</span> ${data.patient.ownerName || 'N/A'}</div>
    <div><span>Phone:</span> ${data.patient.phoneNumber || 'N/A'}</div>
    <div><span>Email:</span> ${data.patient.email || 'N/A'}</div>

    <div><span>Pet:</span> ${data.patient.petName || 'N/A'} (${data.patient.petSpecies || 'N/A'})</div>
    <div><span>Breed:</span> ${data.patient.petBreed || 'N/A'}</div>
    <div><span>Gender:</span> ${data.patient.petGender || 'N/A'}</div>

    <div><span>DOB:</span> ${formatDate(data.patient.petDOB)}</div>
    <div><span>Weight:</span> ${data.patient.petWeight || 'N/A'}</div>
    <div><span>Neutered:</span> ${data.patient.petNeutered ? 'Yes' : 'No'}</div>

    <div><span>Microchip:</span> ${data.patient.microchipId || 'N/A'}</div>
    <div><span>Allergies:</span> ${data.patient.allergies?.length ? data.patient.allergies.join(', ') : 'None'}</div>
    <div><span>Insurance:</span> ${data.patient.insurance || 'None'}</div>
  `;
  html = safeReplace(html, /<!-- PROFILE_CONTENT -->/i, profileGrid);

  // Header meta
  html = safeReplace(html, /<div><strong>Ref:<\/strong>[^<]*<\/div>/i, `<div><strong>Ref:</strong> ${data.patient.ref || 'N/A'}</div>`);
  const reportDate = data.appointments?.[0]?.date ? formatDate(data.appointments[0].date) : formatDate(new Date().toISOString());
  html = safeReplace(html, /<div><strong>Date:<\/strong>[^<]*<\/div>/i, `<div><strong>Date:</strong> ${reportDate}</div>`);

  // Appointment section (replacing diagnosis)
  if (data.appointments && data.appointments.length > 0) {
    let appointmentBody = '';
    data.appointments.forEach((apt, idx) => {
      appointmentBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        ${apt.date ? `<p><strong>Date:</strong> ${formatDate(apt.date)}</p>` : ''}
        ${apt.time ? `<p><strong>Time:</strong> ${apt.time}</p>` : ''}
        ${apt.type ? `<p><strong>Type:</strong> ${apt.type}</p>` : ''}
        ${apt.status ? `<p><strong>Status:</strong> ${apt.status}</p>` : ''}
        ${apt.assignedStaff ? `<p><strong>Assigned Staff:</strong> ${apt.assignedStaff}</p>` : ''}
        ${apt.notes ? `<p><strong>Notes:</strong> ${apt.notes}</p>` : ''}
      `;
    });
    // Replace the section header text to "Appointment" and inject content
    html = safeReplace(html, /(<div class="section">\s*)<div class="section-header">Diagnosis<\/div>(\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1<div class="section-header">Appointment</div>$2${appointmentBody}$3`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Diagnosis<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // Remove prescription, procedure, vaccination sections
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Prescription<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Procedure<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Vaccination<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');

  return html;
}

export interface ReportDataBill extends ReportData {
  bill?: {
    id: string;
    ref: string;
    date: string;
    type?: string;
    status?: string;
    items?: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      total: number;
    }>;
    subtotal?: number;
    discount?: number;
    discountPercent?: number;
    tax?: number;
    taxPercent?: number;
    total: number;
    notes?: string;
  };
}

export function buildBillReportHtml(data: ReportDataBill, billType: 'invoice' | 'estimate' = 'invoice'): string {
  let html = print3Template;

  // Inject clinic info
  const clinic = (data as any).clinic || {};
  const clinicName = clinic.clinicName || clinic.name || 'Clinic Name';
  const clinicEmail = clinic.email || clinic.contactEmail || clinic.emailAddress || '';
  const clinicPhone = clinic.contactInfo || clinic.phone || clinic.phoneNumber || '';

  const clinicContact = [] as string[];
  if (clinicPhone) clinicContact.push(`📞 ${clinicPhone}`);
  if (clinicEmail) clinicContact.push(`✉️ ${clinicEmail}`);

  let clinicLogoUrl = '';
  if (clinic.photoUrl) {
    const url = clinic.photoUrl as string;
    if (url.startsWith('data:') || url.startsWith('data:image') || url.startsWith('iVBOR') || url.startsWith('/')) {
      clinicLogoUrl = url;
    } else {
      clinicLogoUrl = url;
    }
  }

  html = safeReplace(html, /<!-- CLINIC_LOGO_SRC -->/i, clinicLogoUrl);
  html = safeReplace(html, /<!-- CLINIC_NAME -->/i, clinicName);
  html = safeReplace(html, /<!-- CLINIC_CONTACT -->/i, clinicContact.join(' | ') || '');

  // Profile grid
  const profileGrid = `
    <div><span>Owner:</span> ${data.patient.ownerName || 'N/A'}</div>
    <div><span>Phone:</span> ${data.patient.phoneNumber || 'N/A'}</div>
    <div><span>Email:</span> ${data.patient.email || 'N/A'}</div>

    <div><span>Pet:</span> ${data.patient.petName || 'N/A'} (${data.patient.petSpecies || 'N/A'})</div>
    <div><span>Breed:</span> ${data.patient.petBreed || 'N/A'}</div>
    <div><span>Gender:</span> ${data.patient.petGender || 'N/A'}</div>

    <div><span>DOB:</span> ${formatDate(data.patient.petDOB)}</div>
    <div><span>Weight:</span> ${data.patient.petWeight || 'N/A'}</div>
    <div><span>Neutered:</span> ${data.patient.petNeutered ? 'Yes' : 'No'}</div>

    <div><span>Microchip:</span> ${data.patient.microchipId || 'N/A'}</div>
    <div><span>Allergies:</span> ${data.patient.allergies?.length ? data.patient.allergies.join(', ') : 'None'}</div>
    <div><span>Insurance:</span> ${data.patient.insurance || 'None'}</div>
  `;
  html = safeReplace(html, /<!-- PROFILE_CONTENT -->/i, profileGrid);

  // Header meta
  html = safeReplace(html, /<div><strong>Ref:<\/strong>[^<]*<\/div>/i, `<div><strong>Ref:</strong> ${data.patient.ref || 'N/A'}</div>`);
  const reportDate = data.bill?.date ? formatDate(data.bill.date) : formatDate(new Date().toISOString());
  html = safeReplace(html, /<div><strong>Date:<\/strong>[^<]*<\/div>/i, `<div><strong>Date:</strong> ${reportDate}</div>`);

  // Bill section (replacing diagnosis)
  const bill = data.bill;
  if (bill) {
    const sectionTitle = billType === 'estimate' ? 'Estimate' : 'Invoice';
    let billBody = `
      ${bill.ref ? `<p><strong>Reference:</strong> ${bill.ref}</p>` : ''}
      ${bill.status ? `<p><strong>Status:</strong> ${bill.status}</p>` : ''}
      ${bill.type ? `<p><strong>Type:</strong> ${bill.type}</p>` : ''}
      <p style="margin-top: 16px;"><strong>Line Items:</strong></p>
      <table style="width: 100%; border-collapse: collapse; margin: 8px 0;">
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <th style="text-align: left; padding: 8px; font-weight: 700;">Description</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Qty</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Unit Price</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Total</th>
        </tr>
        ${(bill.items || []).map(item => `
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px;">${item.description}</td>
          <td style="text-align: right; padding: 8px;">${item.quantity}</td>
          <td style="text-align: right; padding: 8px;">£ ${formatCents(item.unitPrice)}</td>
          <td style="text-align: right; padding: 8px;">£ ${formatCents(item.total)}</td>
        </tr>
        `).join('')}
      </table>
      <div style="margin-top: 16px; border-top: 2px solid #e5e7eb; padding-top: 12px;">
        ${bill.subtotal ? `<p><strong>Subtotal:</strong> £ ${formatCents(bill.subtotal)}</p>` : ''}
        ${bill.discountPercent ? `<p><strong>Discount (${formatPercent(bill.discountPercent)}%):</strong> -£ ${formatCents(bill.discount || 0)}</p>` : ''}
        ${bill.taxPercent ? `<p><strong>Tax (${formatPercent(bill.taxPercent)}%):</strong> £ ${formatCents(bill.tax || 0)}</p>` : ''}
        <p style="font-size: 16px; font-weight: 700; margin-top: 8px;"><strong>TOTAL:</strong> £ ${formatCents(bill.total)}</p>
      </div>
      ${bill.notes ? `<p style="margin-top: 12px; color: #555;"><strong>Notes:</strong> ${bill.notes}</p>` : ''}
    `;
    html = safeReplace(html, /(<div class="section">\s*)<div class="section-header">Diagnosis<\/div>(\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1<div class="section-header">${sectionTitle}</div>$2${billBody}$3`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Diagnosis<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // Remove prescription, procedure, vaccination sections
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Prescription<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Procedure<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Vaccination<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');

  return html;
}

export function buildReportHtml(data: ReportData): string {
  let html = print3Template;

  // Inject clinic info placeholders if provided
  const clinic = (data as any).clinic || {};
  const clinicName = clinic.clinicName || clinic.name || 'Clinic Name';
  const clinicEmail = clinic.email || clinic.contactEmail || clinic.emailAddress || '';
  const clinicPhone = clinic.contactInfo || clinic.phone || clinic.phoneNumber || '';

  const clinicContact = [] as string[];
  if (clinicPhone) clinicContact.push(`📞 ${clinicPhone}`);
  if (clinicEmail) clinicContact.push(`✉️ ${clinicEmail}`);

  // Logo: if clinic.photoUrl is a base64 or data URL, render an <img>, otherwise show text
  let clinicLogoUrl = '';
  if (clinic.photoUrl) {
    const url = clinic.photoUrl as string;
    if (url.startsWith('data:') || url.startsWith('data:image') || url.startsWith('iVBOR') || url.startsWith('/')) {
      // use as-is (data URL or path)
      clinicLogoUrl = url;
    } else {
      // try to use as URL
      clinicLogoUrl = url;
    }
  }

  html = safeReplace(html, /<!-- CLINIC_LOGO_SRC -->/i, clinicLogoUrl);
  html = safeReplace(html, /<!-- CLINIC_NAME -->/i, clinicName);
  html = safeReplace(html, /<!-- CLINIC_CONTACT -->/i, clinicContact.join(' | ') || '');

  // =================== PROFILE GRID ===================
  const profileGrid = `
    <div><span>Owner:</span> ${data.patient.ownerName || 'N/A'}</div>
    <div><span>Phone:</span> ${data.patient.phoneNumber || 'N/A'}</div>
    <div><span>Email:</span> ${data.patient.email || 'N/A'}</div>

    <div><span>Pet:</span> ${data.patient.petName || 'N/A'} (${data.patient.petSpecies || 'N/A'})</div>
    <div><span>Breed:</span> ${data.patient.petBreed || 'N/A'}</div>
    <div><span>Gender:</span> ${data.patient.petGender || 'N/A'}</div>

    <div><span>DOB:</span> ${formatDate(data.patient.petDOB)}</div>
    <div><span>Weight:</span> ${data.patient.petWeight || 'N/A'}</div>
    <div><span>Neutered:</span> ${data.patient.petNeutered ? 'Yes' : 'No'}</div>

    <div><span>Microchip:</span> ${data.patient.microchipId || 'N/A'}</div>
    <div><span>Allergies:</span> ${data.patient.allergies?.length ? data.patient.allergies.join(', ') : 'None'}</div>
    <div><span>Insurance:</span> ${data.patient.insurance || 'None'}</div>
  `;
  // Inject profile content into the explicit placeholder
  html = safeReplace(html, /<!-- PROFILE_CONTENT -->/i, profileGrid);

  // =================== HEADER META ===================
  html = safeReplace(html, /<div><strong>Ref:<\/strong>[^<]*<\/div>/i, `<div><strong>Ref:</strong> ${data.patient.ref || 'N/A'}</div>`);
  const reportDate = data.diagnosis?.[0]?.date ? formatDate(data.diagnosis[0].date) : formatDate(new Date().toISOString());
  html = safeReplace(html, /<div><strong>Date:<\/strong>[^<]*<\/div>/i, `<div><strong>Date:</strong> ${reportDate}</div>`);

  // =================== DIAGNOSIS SECTION ===================
  if (data.diagnosis && data.diagnosis.length > 0) {
    let diagnosisBody = '';
    data.diagnosis.forEach((d, idx) => {
      diagnosisBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        ${d.reasonForVisit ? `<p><strong>Reason for Visit:</strong> ${d.reasonForVisit}</p>` : ''}
        ${d.subjective?.ownerReported ? `<p><strong>Owner Observations:</strong> ${d.subjective.ownerReported}</p>` : ''}
        ${d.subjective?.behavioralChanges ? `<p><strong>Behavioral Changes:</strong> ${d.subjective.behavioralChanges}</p>` : ''}
        ${d.subjective?.appetiteActivity ? `<p><strong>Appetite / Activity:</strong> ${d.subjective.appetiteActivity}</p>` : ''}
        ${d.objective?.vitals ? `<p><strong>Vitals:</strong> ${d.objective.vitals}</p>` : ''}
        <p><strong>Diagnosis:</strong> ${d.diagnosis}</p>
        ${d.differentials?.length ? `<p><strong>Differentials:</strong> ${d.differentials.join(', ')}</p>` : ''}
        ${d.notes ? `<p><strong>Notes:</strong> ${d.notes}</p>` : ''}
      `;
    });
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Diagnosis<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${diagnosisBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Diagnosis<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // =================== PROCEDURE SECTION ===================
  if (data.procedures && data.procedures.length > 0) {
    let procedureBody = '';
    data.procedures.forEach((p, idx) => {
      procedureBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        ${p.category ? `<p><strong>Category:</strong> ${p.category}</p>` : ''}
        <p><strong>Procedure:</strong> ${p.name}</p>
        ${p.description ? `<p><strong>Description:</strong> ${p.description}</p>` : ''}
        ${p.performedBy ? `<p><strong>Performed By:</strong> ${p.performedBy}</p>` : ''}
        ${p.followUpNotes ? `<p><strong>Follow-up Notes:</strong> ${p.followUpNotes}</p>` : ''}
      `;
    });
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Procedure<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${procedureBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Procedure<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // =================== PRESCRIPTION SECTION ===================
  if (data.prescriptions && data.prescriptions.length > 0) {
    let prescriptionBody = '';
    data.prescriptions.forEach((rx, idx) => {
      prescriptionBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
      `;

      if (rx.medications && rx.medications.length > 0) {
        prescriptionBody += '<p><strong>Medications:</strong></p><ul style="margin: 6px 0 0 18px;">';
        rx.medications.forEach((med) => {
          const parts = [med.name, med.dosage, med.frequency, med.durationDays ? `${med.durationDays} days` : ''].filter(Boolean);
          prescriptionBody += `<li>${parts.join(' — ')}</li>`;
        });
        prescriptionBody += '</ul>';
      }

      prescriptionBody += `${rx.instructions ? `<p><strong>Instructions:</strong> ${rx.instructions}</p>` : ''}`;
    });
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Prescription<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${prescriptionBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Prescription<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // =================== COMBINED VACCINES & DEWORMING SECTION ===================
  const allVaccinesAndDewormings: string[] = [];
  
  if (data.vaccinations && data.vaccinations.length > 0) {
    data.vaccinations.forEach((v) => {
      if (v.items && v.items.length > 0) {
        v.items.forEach((item) => {
          allVaccinesAndDewormings.push(item.vaccineName || 'Vaccine');
        });
      }
    });
  }

  // Add deworming items if they exist
  if (data.deworming && data.deworming.length > 0) {
    data.deworming.forEach((d) => {
      if (d.items && d.items.length > 0) {
        d.items.forEach((item) => {
          allVaccinesAndDewormings.push(item.productName || 'Deworming');
        });
      }
    });
  }

  if (allVaccinesAndDewormings.length > 0) {
    const vaccinationBody = `
      <ul style="margin: 0 0 0 18px;">
        ${allVaccinesAndDewormings.map((name) => `<li>${name}</li>`).join('')}
      </ul>
    `;
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Vaccination<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${vaccinationBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Vaccination<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  return html;
}

export default buildReportHtml;
