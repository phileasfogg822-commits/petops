import { print3Template } from './embeddedTemplates';
import { format24To12 } from './timeFormat';
import { formatCents, formatPercent, percentOf, toCentsInt } from './money';

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr as any;
  }
}

function formatDateTime(dateStr?: string, timeStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    const formattedDate = new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    if (timeStr) {
      const formattedTime = format24To12(timeStr);
      return `${formattedDate} • ${formattedTime}`;
    }
    return formattedDate;
  } catch {
    return dateStr as any;
  }
}

function safeReplace(source: string, find: RegExp | string, replace: string): string {
  return source.replace(find as any, replace);
}

export interface ReportDataBill {
  patient: any;
  clinic?: any;
  bill?: any;
}

export function buildBillReportHtml(data: ReportDataBill, billType: 'invoice' | 'estimate' = 'invoice'): string {
  let html = print3Template;

  const clinic = (data as any).clinic || {};
  const clinicName = clinic.clinicName || clinic.name || 'Clinic Name';
  const clinicEmail = clinic.email || clinic.contactEmail || clinic.emailAddress || '';
  const clinicPhone = clinic.contactInfo || clinic.phone || clinic.phoneNumber || '';

  const clinicContact: string[] = [];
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

  const p = data.patient || {};
  const ownerName = p.ownerName || p.owner || p.owner_fullname || 'N/A';
  const phoneNumber = p.phoneNumber || p.phone || p.contact || 'N/A';
  const emailAddr = p.email || p.emailAddress || '';
  const petName = p.petName || p.name || 'N/A';
  const petSpecies = p.petSpecies || p.type || p.species || 'N/A';
  const petBreed = p.petBreed || p.breed || 'N/A';
  const petGender = p.petGender || p.gender || 'N/A';
  const petDOB = p.petDOB || p.dob || p.dateOfBirth;
  const petWeight = p.petWeight || p.weight || 'N/A';
  const petNeutered = p.petNeutered || p.neutered || false;
  const microchipId = p.microchipId || p.chip || p.microchip || 'N/A';
  const allergies = p.allergies || p.allergyList || [];
  
  // Get insurance info from bill if available (for insurance claims), otherwise from patient
  const bill = data.bill || {};
  const insuranceFromPet = typeof p.insurance === 'object' && p.insurance !== null ? p.insurance : {};
  const insuranceProvider =
    bill.insuranceProviderName ||
    bill.insuranceProvider ||
    insuranceFromPet.provider ||
    insuranceFromPet.providerName ||
    p.insuranceProviderName ||
    p.insuranceProvider ||
    '';
  const insurancePolicyNumber =
    bill.insurancePolicyNumber ||
    insuranceFromPet.policyNumber ||
    p.insurancePolicyNumber ||
    '';
  const insuranceClaimEnabled = Boolean(bill.isInsuranceClaim) || Boolean(insuranceProvider);
  
  const patientDisplayName = petName && petName !== 'N/A'
    ? petName
    : (p.patientName || p.customerName || 'N/A');

  const insuranceDisplay = insuranceClaimEnabled
    ? insurancePolicyNumber
      ? `${insuranceProvider} (Policy: ${insurancePolicyNumber})`
      : insuranceProvider
    : 'None';

  const profileGrid = `
    <div><span>Owner:</span> ${ownerName}</div>
    <div><span>Phone:</span> ${phoneNumber}</div>
    <div><span>Email:</span> ${emailAddr || 'N/A'}</div>

    <div><span>Pet:</span> ${petName} (${petSpecies})</div>
    <div><span>Breed:</span> ${petBreed}</div>
    <div><span>Gender:</span> ${petGender}</div>

    <div><span>DOB:</span> ${formatDate(petDOB)}</div>
    <div><span>Weight:</span> ${petWeight}</div>
    <div><span>Neutered:</span> ${petNeutered ? 'Yes' : 'No'}</div>

    <div><span>Microchip:</span> ${microchipId}</div>
    <div><span>Allergies:</span> ${allergies?.length ? allergies.join(', ') : 'None'}</div>
    <div><span>Insurance:</span> ${insuranceDisplay}</div>
  `;
  html = safeReplace(html, /<!-- PROFILE_CONTENT -->/i, profileGrid);

  // Use invoice/estimate reference for header
  html = safeReplace(html, /<div><strong>Ref:<\/strong>[^<]*<\/div>/i, `<div><strong>Ref:</strong> ${bill?.ref || 'N/A'}</div>`);
  const reportDateTime = bill?.date ? formatDateTime(bill.date, bill.time) : formatDateTime(new Date().toISOString());
  html = safeReplace(
    html,
    /<div><strong>Date:<\/strong>[^<]*<\/div>/i,
    `<div><strong>Date:</strong> ${reportDateTime}</div><div><strong>Patient:</strong> ${patientDisplayName}</div>`,
  );
  if (bill) {
    console.log('🔍 Bill data:', { paymentStatus: bill.paymentStatus, paidAmount: bill.paidAmount, balanceAmount: bill.balanceAmount, total: bill.total });
    const sectionTitle = billType === 'estimate' ? 'Estimate' : 'Invoice';
    // Compute per-item totals and subtotal if not provided.
    // All money here is INTEGER cents; percents are INTEGER hundredths.
    const items = bill.items || [];
    const computedItems = items.map((item:any) => {
      const qty = Number(item.quantity || 1);
      const unit = toCentsInt(item.unitPrice || 0);
      const disc = toCentsInt(item.discountAmount || 0);
      const lineTotal = toCentsInt(item.total ?? item.lineTotal ?? Math.max(0, qty * unit - disc));
      return { ...item, _qty: qty, _unit: unit, _discount: disc, _lineTotal: lineTotal };
    });
    const subtotalComputed = toCentsInt(bill.subtotal ?? computedItems.reduce((s:any, it:any) => s + (it._qty * it._unit - (it._discount || 0)), 0));
    const discountAmountComputed = toCentsInt(bill.discountAmount ?? bill.discount ?? percentOf(subtotalComputed, bill.discountPercent || 0));
    const taxAmountComputed = toCentsInt(bill.tax ?? percentOf(subtotalComputed - discountAmountComputed, bill.taxPercent || 0));
    const totalComputed = toCentsInt(bill.total ?? subtotalComputed - discountAmountComputed + taxAmountComputed);

    let billBody = `
      ${bill.ref ? `<p><strong>Reference:</strong> ${bill.ref}</p>` : ''}
      ${bill.status ? `<p><strong>Status:</strong> ${bill.status}</p>` : ''}
      ${bill.type ? `<p><strong>Type:</strong> ${bill.type}</p>` : ''}
      ${insuranceClaimEnabled ? `<p style="background-color: #f0fdf4; border-left: 4px solid #22c55e; padding: 8px; margin: 8px 0;"><strong>Insurance Claim:</strong> ${insuranceDisplay}</p>` : ''}
      <p style="margin-top: 16px;"><strong>Line Items:</strong></p>
      <table style="width: 100%; border-collapse: collapse; margin: 8px 0;">
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <th style="text-align: left; padding: 8px; font-weight: 700;">Description</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Qty</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Unit Price</th>
          <th style="text-align: right; padding: 8px; font-weight: 700;">Line Total</th>
        </tr>
        ${computedItems.map((item:any) => `
        <tr style="border-bottom: 1px solid #f1f5f9;">
          <td style="padding: 8px;">${item.description || ''}</td>
          <td style="text-align: right; padding: 8px;">${item._qty}</td>
          <td style="text-align: right; padding: 8px;">£ ${formatCents(item._unit || 0)}</td>
          <td style="text-align: right; padding: 8px;">£ ${formatCents(item._lineTotal || 0)}</td>
        </tr>
        `).join('')}
      </table>
      <div style="margin-top: 16px; border-top: 2px solid #e5e7eb; padding-top: 12px;">
        <p><strong>Subtotal:</strong> £ ${formatCents(subtotalComputed)}</p>
        ${bill.discountPercent ? `<p><strong>Discount (${formatPercent(bill.discountPercent)}%):</strong> -£ ${formatCents(discountAmountComputed)}</p>` : (bill.discountAmount ? `<p><strong>Discount:</strong> -£ ${formatCents(discountAmountComputed)}</p>` : '')}
        ${bill.taxPercent ? `<p><strong>Tax (${formatPercent(bill.taxPercent)}%):</strong> £ ${formatCents(taxAmountComputed)}</p>` : (bill.tax ? `<p><strong>Tax:</strong> £ ${formatCents(taxAmountComputed)}</p>` : '')}
        <p style="font-size: 16px; font-weight: 700; margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;"><strong>TOTAL AMOUNT:</strong> £ ${formatCents(totalComputed)}</p>
        ${(bill.paymentStatus === 'partially_paid' || bill.status === 'partially_paid') ? `<p style="margin-top: 8px;"><strong>Paid Amount:</strong> £ ${formatCents(bill.paidAmount || 0)}</p>` : ''}
        ${(bill.paymentStatus === 'partially_paid' || bill.status === 'partially_paid') ? `<p style="margin-top: 8px; font-weight: 700; color: #dc2626;"><strong>Balance Amount:</strong> £ ${formatCents(bill.balanceAmount ?? Math.max(0, totalComputed - (bill.paidAmount || 0)))}</p>` : ''}
      </div>

      ${bill.notes ? `<p style="margin-top: 12px; color: #555;"><strong>Notes:</strong> ${bill.notes}</p>` : ''}
    `;
    html = safeReplace(html, /(<div class="section">\s*)<div class="section-header">Diagnosis<\/div>(\s*<div class="section-body">)[\s\S]*?(<\/div>\s*<\/div>)/i, `$1<div class="section-header">${sectionTitle}</div>$2${billBody}$3`);
  } else {
    html = safeReplace(html, /<div class="section">\s*<div class="section-header">Diagnosis<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  }

  // Remove other sections
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Prescription<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Procedure<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');
  html = safeReplace(html, /<div class="section">\s*<div class="section-header">Vaccination<\/div>[\s\S]*?<\/div>\s*<\/div>/i, '');

  return html;
}

export default buildBillReportHtml;

export function generateBillHtml(data: ReportDataBill, billType: 'invoice' | 'estimate' = 'invoice') {
  return buildBillReportHtml(data, billType);
}
