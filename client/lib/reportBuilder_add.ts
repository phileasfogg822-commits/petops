import { ReportData, formatDate, safeReplace } from './reportBuilder';
import { print3Template } from './embeddedTemplates';
import { formatCents, formatPercent } from './money';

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
