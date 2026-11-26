// Simple date formatter to avoid external dependencies
function formatDate(date: Date, pattern: string = 'yyyy-MM-dd HH:mm:ss'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  if (pattern === 'yyyy-MM-dd HH:mm:ss') {
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
  return date.toISOString();
}

// Format 24-hour time to 12-hour format with AM/PM
function formatTimeTo12Hour(time24: string): string {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  let h = parseInt(hours, 10);
  const m = minutes;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

interface PrintTemplateData {
  title: string;
  petName: string;
  petAge?: string;
  petBreed?: string;
  petType?: string;
  ownerName?: string;
  contactNumber?: string;
  doctorName: string;
  timestamp?: string;
  content: string; // HTML content for the main body
}

export interface ClinicInfo {
  name: string;
  website: string;
  email: string;
  phone: string;
  location: string;
  logo?: string; // base64 or URL
}

const DEFAULT_CLINIC: ClinicInfo = {
  name: 'Pet Clinic Companion',
  website: 'www.petclinic.com',
  email: 'info@petclinic.com',
  phone: '+1 (555) 123-4567',
  location: '123 Veterinary Street, City, Country',
};

export function generateProfessionalPrintHTML(
  data: PrintTemplateData,
  clinic: ClinicInfo = DEFAULT_CLINIC
): string {
  const timestamp = data.timestamp || formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss');
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: white;
            color: #333;
            line-height: 1.6;
          }
          
          .page {
            width: 210mm;
            height: 297mm;
            margin: 0 auto;
            padding: 20mm;
            background: white;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
          }
          
          /* Header */
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 30px;
            border-bottom: 2px solid #2c3e50;
            padding-bottom: 15px;
          }
          
          .logo-section {
            display: flex;
            align-items: center;
            gap: 15px;
          }
          
          .logo {
            width: 60px;
            height: 60px;
            background: #3498db;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 24px;
          }
          
          .clinic-header {
            display: flex;
            flex-direction: column;
            gap: 3px;
          }
          
          .clinic-name {
            font-size: 18pt;
            font-weight: bold;
            color: #2c3e50;
          }
          
          .clinic-tagline {
            font-size: 11pt;
            color: #666;
            font-style: italic;
          }
          
          .timestamp-section {
            text-align: right;
          }
          
          .label {
            font-size: 9pt;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          .value {
            font-size: 11pt;
            font-weight: 600;
            color: #2c3e50;
            margin-top: 2px;
          }
          
          /* Pet & Owner Info */
          .info-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 25px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
          }
          
          .info-group {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          
          .info-label {
            font-size: 9pt;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 600;
          }
          
          .info-value {
            font-size: 12pt;
            color: #333;
            font-weight: 500;
          }
          
          /* Document Title */
          .doc-title {
            text-align: center;
            font-size: 16pt;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 1px;
            border-bottom: 1px solid #bdc3c7;
            padding-bottom: 10px;
          }
          
          /* Content Body */
          .content-body {
            flex: 1;
            margin-bottom: 20px;
            font-size: 11pt;
            line-height: 1.8;
          }
          
          .content-body table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          
          .content-body th {
            background: #34495e;
            color: white;
            padding: 10px;
            text-align: left;
            font-size: 10pt;
            font-weight: 600;
            border: 1px solid #2c3e50;
          }
          
          .content-body td {
            padding: 8px 10px;
            border: 1px solid #ddd;
            font-size: 11pt;
          }
          
          .content-body tr:nth-child(even) {
            background: #f8f9fa;
          }
          
          .content-section {
            margin-bottom: 15px;
          }
          
          .content-section-title {
            font-size: 12pt;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 8px;
            padding-bottom: 5px;
            border-bottom: 1px solid #bdc3c7;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          .content-section-body {
            font-size: 11pt;
            line-height: 1.8;
            color: #555;
            padding: 10px;
            background: #fafbfc;
            border-left: 3px solid #3498db;
            border-radius: 4px;
          }
          
          /* Doctor Signature */
          .doctor-section {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #bdc3c7;
            display: flex;
            justify-content: space-between;
          }
          
          .doctor-info {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          
          .doctor-name-label {
            font-size: 9pt;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          .doctor-name {
            font-size: 11pt;
            font-weight: 600;
            color: #2c3e50;
            margin-top: 2px;
          }
          
          .signature-line {
            width: 150px;
            border-top: 1px solid #333;
            margin-top: 20px;
          }
          
          /* Footer */
          .footer {
            border-top: 2px solid #2c3e50;
            padding-top: 10px;
            margin-top: auto;
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 20px;
            text-align: center;
            font-size: 9pt;
            color: #666;
          }
          
          .footer-item {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }
          
          .footer-label {
            font-weight: 600;
            color: #2c3e50;
            text-transform: uppercase;
            font-size: 8pt;
            letter-spacing: 0.5px;
          }
          
          .footer-value {
            font-size: 9pt;
            color: #555;
          }
          
          /* Print Styles */
          @media print {
            body {
              background: white;
            }
            .page {
              box-shadow: none;
              margin: 0;
              padding: 15mm;
              height: auto;
            }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <!-- Header -->
          <div class="header">
            <div class="logo-section">
              <div class="logo">🐾</div>
              <div class="clinic-header">
                <div class="clinic-name">${clinic.name}</div>
                <div class="clinic-tagline">Professional Veterinary Care</div>
              </div>
            </div>
            <div class="timestamp-section">
              <div class="label">Document Generated</div>
              <div class="value">${timestamp}</div>
              <div class="label" style="margin-top: 8px;">Reference</div>
              <div class="value">#${Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
            </div>
          </div>
          
          <!-- Pet & Owner Information -->
          <div class="info-section">
            <div class="info-group">
              <div class="info-label">Patient (Pet)</div>
              <div class="info-value">${data.petName}</div>
            </div>
            <div class="info-group">
              <div class="info-label">Owner</div>
              <div class="info-value">${data.ownerName || '—'}</div>
            </div>
            <div class="info-group">
              <div class="info-label">Age / Type</div>
              <div class="info-value">${data.petAge || '—'} • ${data.petType || '—'}</div>
            </div>
            <div class="info-group">
              <div class="info-label">Breed</div>
              <div class="info-value">${data.petBreed || '—'}</div>
            </div>
            <div class="info-group">
              <div class="info-label">Contact Number</div>
              <div class="info-value">${data.contactNumber || '—'}</div>
            </div>
            <div class="info-group">
              <div class="info-label">Attending Veterinarian</div>
              <div class="info-value">${data.doctorName}</div>
            </div>
          </div>
          
          <!-- Document Title -->
          <div class="doc-title">${data.title}</div>
          
          <!-- Content Body -->
          <div class="content-body">
            ${data.content}
          </div>
          
          <!-- Doctor Section -->
          <div class="doctor-section">
            <div class="doctor-info">
              <div>
                <div class="doctor-name-label">Approved By</div>
                <div class="doctor-name">${data.doctorName}</div>
              </div>
              <div class="signature-line"></div>
            </div>
          </div>
          
          <!-- Footer -->
          <div class="footer">
            <div class="footer-item">
              <div class="footer-label">Website</div>
              <div class="footer-value">${clinic.website}</div>
            </div>
            <div class="footer-item">
              <div class="footer-label">Email</div>
              <div class="footer-value">${clinic.email}</div>
            </div>
            <div class="footer-item">
              <div class="footer-label">Contact</div>
              <div class="footer-value">${clinic.phone}</div>
            </div>
          </div>
          <div style="text-align: center; font-size: 8pt; color: #999; margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
            ${clinic.location}
          </div>
        </div>
      </body>
    </html>
  `;
}

export function createDiagnosisContent(diagnosis: any): string {
  return `
    <div class="content-section">
      <div class="content-section-title">Diagnosis Information</div>
      <div class="content-section-body">
        <strong>Date:</strong> ${diagnosis.date || '—'}<br/>
        <strong>Time:</strong> ${diagnosis.time || '—'}<br/>
        <strong>Diagnosis:</strong> ${diagnosis.diagnosis || '—'}<br/>
        <strong>Issue Type:</strong> ${diagnosis.issueType || '—'}<br/>
        <strong>Diagnosed By:</strong> ${diagnosis.diagnosedBy || '—'}<br/>
        <strong>Visit Type:</strong> ${diagnosis.visitType || '—'}<br/>
        <strong>Reason for Visit:</strong> ${diagnosis.reasonForVisit || '—'}
      </div>
    </div>
    
    <div class="content-section">
      <div class="content-section-title">Clinical Findings</div>
      <div class="content-section-body">
        <strong>Subjective:</strong><br/>
        ${diagnosis.subjectiveFindings || '—'}<br/><br/>
        <strong>Objective:</strong><br/>
        ${diagnosis.objectiveFindings || '—'}
      </div>
    </div>
    
    ${diagnosis.differentials ? `
    <div class="content-section">
      <div class="content-section-title">Differential Diagnoses</div>
      <div class="content-section-body">
        ${diagnosis.differentials}
      </div>
    </div>
    ` : ''}
    
    ${diagnosis.diagnosticCertainty ? `
    <div class="content-section">
      <div class="content-section-title">Diagnostic Certainty</div>
      <div class="content-section-body">
        ${diagnosis.diagnosticCertainty}
      </div>
    </div>
    ` : ''}
  `;
}

export function createPrescriptionContent(prescription: any): string {
  const medications = prescription.medications || [];
  const medicineTable = medications.length > 0
    ? `
      <table>
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Frequency</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          ${medications.map((m: any) => `
            <tr>
              <td>${m.name || m.medicine || '—'}</td>
              <td>${m.dosage || '—'}</td>
              <td>${m.frequency || '—'}</td>
              <td>${m.duration || '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `
    : `<div class="content-section-body">No medications prescribed</div>`;
  
  return `
    <div class="content-section">
      <div class="content-section-title">Prescribed Medications</div>
      ${medicineTable}
    </div>
    
    ${prescription.instructions ? `
    <div class="content-section">
      <div class="content-section-title">Instructions</div>
      <div class="content-section-body">
        ${prescription.instructions}
      </div>
    </div>
    ` : ''}
    
    ${prescription.warnings ? `
    <div class="content-section">
      <div class="content-section-title">Warnings & Precautions</div>
      <div class="content-section-body">
        ${prescription.warnings}
      </div>
    </div>
    ` : ''}
  `;
}

export function createProcedureContent(procedure: any): string {
  return `
    <div class="content-section">
      <div class="content-section-title">Procedure Details</div>
      <div class="content-section-body">
        <strong>Procedure Name:</strong> ${procedure.name || '—'}<br/>
        <strong>Category:</strong> ${procedure.category || '—'}<br/>
        <strong>Duration:</strong> ${procedure.durationMinutes || '—'} minutes<br/>
        <strong>Performed By:</strong> ${procedure.performedBy || '—'}
      </div>
    </div>
    
    <div class="content-section">
      <div class="content-section-title">Clinical Notes</div>
      <div class="content-section-body">
        ${procedure.clinicalNotes || '—'}
      </div>
    </div>
    
    ${procedure.outcome ? `
    <div class="content-section">
      <div class="content-section-title">Outcome</div>
      <div class="content-section-body">
        ${procedure.outcome}
      </div>
    </div>
    ` : ''}
    
    ${procedure.followUpNotes ? `
    <div class="content-section">
      <div class="content-section-title">Follow-up Notes</div>
      <div class="content-section-body">
        ${procedure.followUpNotes}
      </div>
    </div>
    ` : ''}
  `;
}

export function createVaccinationContent(vaccination: any): string {
  return `
    <div class="content-section">
      <div class="content-section-title">Vaccination Details</div>
      <div class="content-section-body">
        <strong>Vaccine Name:</strong> ${vaccination.vaccineName || '—'}<br/>
        <strong>Category:</strong> ${vaccination.category || '—'}<br/>
        <strong>Batch Number:</strong> ${vaccination.batchNumber || '—'}<br/>
        <strong>Administered Date:</strong> ${vaccination.administeredDate || '—'}<br/>
        <strong>Administered By:</strong> ${vaccination.staffId || '—'}<br/>
        <strong>Injection Site:</strong> ${vaccination.injectionSite || '—'}<br/>
        <strong>Next Due Date:</strong> ${vaccination.nextDueDate || '—'}<br/>
        <strong>Status:</strong> ${vaccination.status || '—'}
      </div>
    </div>
    
    ${vaccination.notes ? `
    <div class="content-section">
      <div class="content-section-title">Notes</div>
      <div class="content-section-body">
        ${vaccination.notes}
      </div>
    </div>
    ` : ''}
  `;
}

export function createAppointmentContent(appointment: any): string {
  return `
    <div class="content-section">
      <div class="content-section-title">Appointment Details</div>
      <div class="content-section-body">
        <strong>Date:</strong> ${appointment.date || '—'}<br/>
        <strong>Time:</strong> ${formatTimeTo12Hour(appointment.time) || '—'}<br/>
        <strong>Type:</strong> ${appointment.type || '—'}<br/>
        <strong>Status:</strong> ${appointment.status || '—'}<br/>
        <strong>Assigned Staff:</strong> ${appointment.assignedStaff || '—'}
      </div>
    </div>
    
    ${appointment.notes ? `
    <div class="content-section">
      <div class="content-section-title">Notes</div>
      <div class="content-section-body">
        ${appointment.notes}
      </div>
    </div>
    ` : ''}
  `;
}
