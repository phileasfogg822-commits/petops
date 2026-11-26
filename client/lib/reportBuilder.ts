import { print3Template } from './embeddedTemplates';

export interface ReportData {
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
    attachments?: Array<{ id: string; type: string; uri: string; name: string }>;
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
    findings?: string;
  }>;
  prescriptions?: Array<{
    id: string;
    date: string;
    medication?: string;
    medications?: Array<{
      id: string;
      name: string;
      dosage?: string;
      qty?: string;
      frequency?: string;
      durationDays?: number;
      instructions?: string;
      clinicalNotes?: string;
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
    direction?: string;
    manufacturer?: string;
    injectionSite?: string;
    administeredBy?: string;
    status?: string;
    total?: number;
    notes?: string;
  }>;
  deworming?: Array<{
    id: string;
    date: string;
    direction?: string;
    items?: Array<{
      productId: string;
      productName: string;
      quantity?: number;
      cost?: number;
    }>;
  }>;
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function safeReplace(source: string, find: RegExp | string, replace: string): string {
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

  // Add image viewer script immediately at the start
  const imageViewerScript = `<script>
    window.openImageViewer = function(imageUri, imageName) {
      const viewerHtml = [
        '<!DOCTYPE html>',
        '<html>',
        '<head>',
        '  <meta charset="UTF-8">',
        '  <title>Image Viewer - ' + imageName + '</title>',
        '  <style>',
        '    body {',
        '      margin: 0;',
        '      padding: 0;',
        '      background-color: #1f2937;',
        '      display: flex;',
        '      justify-content: center;',
        '      align-items: center;',
        '      min-height: 100vh;',
        '      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;',
        '    }',
        '    .container {',
        '      max-width: 90vw;',
        '      max-height: 90vh;',
        '      display: flex;',
        '      flex-direction: column;',
        '      align-items: center;',
        '      gap: 16px;',
        '    }',
        '    img {',
        '      max-width: 100%;',
        '      max-height: 80vh;',
        '      border-radius: 8px;',
        '      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);',
        '    }',
        '    .info {',
        '      color: #e5e7eb;',
        '      font-size: 14px;',
        '      text-align: center;',
        '    }',
        '    .buttons {',
        '      display: flex;',
        '      gap: 12px;',
        '    }',
        '    button {',
        '      padding: 10px 20px;',
        '      border: none;',
        '      border-radius: 6px;',
        '      font-size: 14px;',
        '      font-weight: 600;',
        '      cursor: pointer;',
        '      color: white;',
        '    }',
        '    .download-btn {',
        '      background-color: #3b82f6;',
        '    }',
        '    .download-btn:hover {',
        '      background-color: #2563eb;',
        '    }',
        '    .close-btn {',
        '      background-color: #6b7280;',
        '    }',
        '    .close-btn:hover {',
        '      background-color: #4b5563;',
        '    }',
        '  </style>',
        '</head>',
        '<body>',
        '  <div class="container">',
        '    <img src="' + imageUri + '" alt="' + imageName + '" />',
        '    <div class="info">',
        '      <p>' + imageName + '</p>',
        '    </div>',
        '    <div class="buttons">',
        '      <button class="download-btn" onclick="downloadImage()">⬇ Download</button>',
        '      <button class="close-btn" onclick="window.close()">✕ Close</button>',
        '    </div>',
        '  </div>',
        '  <scr' + 'ipt>',
        '    function downloadImage() {',
        '      const link = document.createElement("a");',
        '      link.href = "' + imageUri + '";',
        '      link.download = "' + imageName + '";',
        '      document.body.appendChild(link);',
        '      link.click();',
        '      document.body.removeChild(link);',
        '    }',
        '  </scr' + 'ipt>',
        '</body>',
        '</html>',
      ].join('\n');
      const blob = new Blob([viewerHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1000,height=800');
    };
  </script>`;
  
  html = html.replace('<body', imageViewerScript + '<body');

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
      // Build attachments HTML (images)
      let attachmentsHtml = '';
      if (d.attachments && d.attachments.length > 0) {
        const images = d.attachments.filter((att: any) => att.type === 'image' || att.uri?.match(/\.(jpg|jpeg|png|gif|webp)$/i) || att.uri?.startsWith('data:image'));
        if (images.length > 0) {
          attachmentsHtml = `
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
              <p><strong>Attached Images:</strong></p>
              <div style="display: flex; flex-wrap: wrap; gap: 16px;">
                ${images.map((img: any, imgIdx: number) => {
                  const imageId = `diag-img-${idx}-${imgIdx}`;
                  const safeImageUri = img.uri.replace(/'/g, "\\'");
                  return `
                  <div style="flex: 1; min-width: 200px; text-align: center;">
                    <img id="${imageId}" src="${img.uri}" alt="${img.name || 'Diagnosis Image'}" style="max-height: 80mm; max-width: 100%; border-radius: 4px; border: 1px solid #e5e7eb; display: block; margin: 0 auto 8px;" />
                    <a href="${img.uri}" download="${img.name || `diagnosis-image-${idx}-${imgIdx}.jpg`}" style="display: inline-block; padding: 4px 8px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px; font-size: 11px; font-weight: 600; margin: 0 2px;">⬇ Download</a>
                  </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
      }
      
      diagnosisBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        <p style="margin-bottom: 8px;"><strong>Date:</strong> ${formatDate(d.date)}</p>
        ${d.reasonForVisit ? `<p><strong>Reason for Visit:</strong> ${d.reasonForVisit}</p>` : ''}
        ${d.subjective?.ownerReported ? `<p><strong>Owner Observations:</strong> ${d.subjective.ownerReported}</p>` : ''}
        ${d.ownerNotes ? `<p><strong>Owner Notes:</strong> ${d.ownerNotes}</p>` : ''}
        ${d.subjective?.behavioralChanges ? `<p><strong>Behavioral Changes:</strong> ${d.subjective.behavioralChanges}</p>` : ''}
        ${d.subjective?.appetiteActivity ? `<p><strong>Appetite / Activity:</strong> ${d.subjective.appetiteActivity}</p>` : ''}
        ${d.objective?.vitals ? `<p><strong>Vitals:</strong> ${d.objective.vitals}</p>` : ''}
        ${d.objective?.examNotes ? `<p><strong>Exam Notes:</strong> ${d.objective.examNotes}</p>` : ''}
        ${d.objective?.observableSigns ? `<p><strong>Observable Signs:</strong> ${d.objective.observableSigns}</p>` : ''}
        <p><strong>Diagnosis:</strong> ${d.diagnosis}</p>
        ${d.differentials?.length ? `<p><strong>Differentials:</strong> ${d.differentials.join(', ')}</p>` : ''}
        ${d.notes ? `<p><strong>Notes:</strong> ${d.notes}</p>` : ''}
        ${attachmentsHtml}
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
        <p style="margin-bottom: 8px;"><strong>Date:</strong> ${formatDate(p.date)}</p>
        ${p.category ? `<p><strong>Category:</strong> ${p.category}</p>` : ''}
        <p><strong>Procedure:</strong> ${p.name}</p>
        ${p.description ? `<p><strong>Description:</strong> ${p.description}</p>` : ''}
        ${p.performedBy ? `<p><strong>Performed By:</strong> ${p.performedBy}</p>` : ''}
        ${p.followUpNotes ? `<p><strong>Follow-up Notes:</strong> ${p.followUpNotes}</p>` : ''}
        ${p.clinicalNotes ? `<p><strong>Clinical Notes:</strong> ${p.clinicalNotes}</p>` : ''}
        ${p.findings ? `<p><strong>Findings:</strong> ${p.findings}</p>` : ''}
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
        <p style="margin-bottom: 8px;"><strong>Date:</strong> ${formatDate(rx.date)}</p>
      `;

      if (rx.medications && rx.medications.length > 0) {
        prescriptionBody += '<p><strong>Medications:</strong></p>';
        rx.medications.forEach((med) => {
          prescriptionBody += '<ul style="margin: 6px 0 0 18px; list-style: none; padding-left: 0;">';
          prescriptionBody += `<li style="margin-bottom: 8px;">`;
          prescriptionBody += `<div><strong>Medicine:</strong> ${med.name || 'N/A'}</div>`;
          if (med.dosage) prescriptionBody += `<div style="margin-left: 12px;"><strong>Dosage:</strong> ${med.dosage}</div>`;
          if (med.qty) prescriptionBody += `<div style="margin-left: 12px;"><strong>Qty:</strong> ${med.qty}</div>`;
          if (med.frequency) prescriptionBody += `<div style="margin-left: 12px;"><strong>Frequency:</strong> ${med.frequency}</div>`;
          if (med.durationDays) prescriptionBody += `<div style="margin-left: 12px;"><strong>Duration:</strong> ${med.durationDays} days</div>`;
          if (med.instructions) prescriptionBody += `<div style="margin-left: 12px;"><strong>Instructions:</strong> ${med.instructions}</div>`;
          if (med.clinicalNotes) prescriptionBody += `<div style="margin-left: 12px;"><strong>Clinical Notes:</strong> ${med.clinicalNotes}</div>`;
          prescriptionBody += `</li>`;
          prescriptionBody += '</ul>';
        });
      }

      prescriptionBody += `${rx.prescribedBy ? `<p><strong>Prescribed By:</strong> ${rx.prescribedBy}</p>` : ''}`;
      prescriptionBody += `${rx.instructions ? `<p><strong>Notes:</strong> ${rx.instructions}</p>` : ''}`;
    });
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Prescription<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${prescriptionBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Prescription<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // =================== COMBINED VACCINES & DEWORMING SECTION ===================
  const allVaccinesAndDewormings: Array<{ name: string; date: string; notes?: string; direction?: string }> = [];
  
  if (data.vaccinations && data.vaccinations.length > 0) {
    data.vaccinations.forEach((v) => {
      if (v.items && v.items.length > 0) {
        v.items.forEach((item) => {
          allVaccinesAndDewormings.push({
            name: item.vaccineName || 'Vaccine',
            date: v.date,
            notes: v.notes || undefined,
            direction: v.direction || undefined,
          });
        });
      }
    });
  }

  // Add deworming items if they exist
  if (data.deworming && data.deworming.length > 0) {
    data.deworming.forEach((d) => {
      if (d.items && d.items.length > 0) {
        d.items.forEach((item) => {
          allVaccinesAndDewormings.push({
            name: item.productName || 'Deworming',
            date: d.date,
            direction: d.direction || undefined,
          });
        });
      }
    });
  }

  if (allVaccinesAndDewormings.length > 0) {
    const vaccinationBody = `
      <ul style="margin: 0 0 0 18px;">
        ${allVaccinesAndDewormings.map((item) => `
          <li>
            ${item.name} <span style="color: #6b7280; font-size: 0.9em;">(${formatDate(item.date)})</span>
            ${item.direction ? `<div style="margin-top: 4px; color: #4b5563;"><strong>Direction:</strong> ${item.direction}</div>` : ''}
            ${item.notes ? `<div style="margin-top: 4px; color: #4b5563;"><strong>Notes:</strong> ${item.notes}</div>` : ''}
          </li>
        `).join('')}
      </ul>
    `;
    html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Vaccination<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${vaccinationBody}$2`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Vaccination<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  return html;
}

export default buildReportHtml;
