const fs = require('fs');
const path = require('path');

const outFile = path.join(__dirname, 'output_report_2026-01-31.html');
const embeddedPath = path.join(__dirname, '..', 'client', 'lib', 'embeddedTemplates.ts');
const embeddedSource = fs.readFileSync(embeddedPath, 'utf8');
const m = embeddedSource.match(/export const print3Template\s*=\s*`([\s\S]*?)`;/m);
if (!m) {
  console.error('Could not locate print3Template in', embeddedPath);
  process.exit(1);
}
const template = m[1];

// Sample data for 31 Jan 2026
const data = {
  patient: {
    ref: 'PET-000321',
    ownerName: 'John Smith',
    phoneNumber: '+1 555-0123',
    email: 'john.smith@example.com',
    petName: 'Max',
    petSpecies: 'Dog',
    petBreed: 'Golden Retriever',
    petGender: 'Male',
    petDOB: null,
    petWeight: '42',
    petNeutered: true,
    microchipId: '02455547',
    allergies: [],
    insurance: 'None'
  },
  clinic: {
    clinicName: 'PetCare Clinic',
    email: 'contact@petcare.example',
    contactInfo: '+1 555-0100',
    photoUrl: '',
  },
  diagnosis: [
    {
      id: 'd1',
      date: '2026-01-31',
      diagnosis: 'ACL Tear – Right Knee',
      diagnosedBy: 'Dr. Sarah',
      reasonForVisit: 'Limping and reduced weight bearing on right hind leg.',
      subjective: { ownerReported: 'Symptoms began three days ago after outdoor activity.' },
      objective: { vitals: 'Temp 38.5°C, HR 92 bpm' },
      notes: 'Patient presented with acute lameness. Orthopedic exam suggests ACL involvement.'
    }
  ],
  procedures: [
    {
      id: 'p1',
      date: '2026-01-31',
      name: 'Ovariohysterectomy (Spay)',
      description: 'Standard surgical approach followed under general anesthesia. Procedure completed without complications.',
      performedBy: 'Dr. Ahmed'
    }
  ],
  prescriptions: [
    {
      id: 'r1',
      date: '2026-01-31',
      medications: [
        { id: 'm1', name: 'Amoxicillin 500mg', dosage: '500mg', frequency: '1 tablet twice daily', durationDays: 7 }
      ],
      instructions: 'Give with food. Finish full course.',
      prescribedBy: 'Dr. Sarah'
    }
  ],
  vaccinations: [
    { id: 'v1', date: '2026-01-15', items: [{ vaccineName: 'DHPP (VANGUARD Plus5 L4)' }] },
    { id: 'v2', date: '2026-01-10', items: [{ vaccineName: 'Rabies Booster' }] }
  ],
  deworming: []
};

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function safeReplace(source, find, replace) {
  return source.replace(find, replace);
}

// Replicate reportBuilder logic
let html = template;

// Inject clinic info placeholders if provided
const clinic = data.clinic || {};
const clinicName = clinic.clinicName || clinic.name || 'Clinic Name';
const clinicEmail = clinic.email || clinic.contactEmail || clinic.emailAddress || '';
const clinicPhone = clinic.contactInfo || clinic.phone || clinic.phoneNumber || '';

const clinicContact = [];
if (clinicPhone) clinicContact.push(`📞 ${clinicPhone}`);
if (clinicEmail) clinicContact.push(`✉️ ${clinicEmail}`);

let clinicLogoHtml = 'LOGO';
if (clinic.photoUrl) {
  const url = clinic.photoUrl;
  if (url.startsWith('data:') || url.startsWith('iVBOR') || url.startsWith('/')) {
    clinicLogoHtml = url;
  } else {
    clinicLogoHtml = url;
  }
}

html = safeReplace(html, /<!-- CLINIC_LOGO_SRC -->/i, clinicLogoHtml);
html = safeReplace(html, /<!-- CLINIC_NAME -->/i, clinicName);
html = safeReplace(html, /<!-- CLINIC_CONTACT -->/i, clinicContact.join(' | ') || '');

// PROFILE GRID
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

// HEADER META
html = safeReplace(html, /<div><strong>Ref:<\/strong>[^<]*<\/div>/i, `<div><strong>Ref:</strong> ${data.patient.ref || 'N/A'}</div>`);
const reportDate = data.diagnosis?.[0]?.date ? formatDate(data.diagnosis[0].date) : formatDate(new Date().toISOString());
html = safeReplace(html, /<div><strong>Date:<\/strong>[^<]*<\/div>/i, `<div><strong>Date:</strong> ${reportDate}</div>`);

// DIAGNOSIS SECTION
if (data.diagnosis && data.diagnosis.length > 0) {
  let diagnosisBody = '';
  data.diagnosis.forEach((d, idx) => {
    diagnosisBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        ${d.reasonForVisit ? `<p><strong>Reason for Visit:</strong> ${d.reasonForVisit}</p>` : ''}
        ${d.subjective?.ownerReported ? `<p><strong>Owner Observations:</strong> ${d.subjective.ownerReported}</p>` : ''}
        ${d.objective?.vitals ? `<p><strong>Vitals:</strong> ${d.objective.vitals}</p>` : ''}
        <p><strong>Diagnosis:</strong> ${d.diagnosis}</p>
        ${d.notes ? `<p><strong>Notes:</strong> ${d.notes}</p>` : ''}
      `;
  });
  html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Diagnosis<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${diagnosisBody}$2`);
} else {
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Diagnosis<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
}

// PROCEDURE SECTION
if (data.procedures && data.procedures.length > 0) {
  let procedureBody = '';
  data.procedures.forEach((p, idx) => {
    procedureBody += `
        ${idx > 0 ? '<hr style="margin: 12px 0; border: none; border-top: 1px solid #e5e7eb;">' : ''}
        <p><strong>Procedure:</strong> ${p.name}</p>
        ${p.description ? `<p><strong>Description:</strong> ${p.description}</p>` : ''}
        ${p.performedBy ? `<p><strong>Performed By:</strong> ${p.performedBy}</p>` : ''}
      `;
  });
  html = safeReplace(html, /(<div class="section">\s*<div class="section-header">Procedure<\/div>\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1${procedureBody}$2`);
} else {
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Procedure<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
}

// PRESCRIPTION SECTION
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

// VACCINATION SECTION
const allVaccinesAndDewormings = [];

if (data.vaccinations && data.vaccinations.length > 0) {
  data.vaccinations.forEach((v) => {
    if (v.items && v.items.length > 0) {
      v.items.forEach((item) => {
        allVaccinesAndDewormings.push(item.vaccineName || 'Vaccine');
      });
    }
  });
}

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

fs.writeFileSync(outFile, html, 'utf8');
console.log('Generated report written to', outFile);
