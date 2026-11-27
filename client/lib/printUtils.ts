import * as Print from 'expo-print';
import { Alert } from 'react-native';
import { formatTimeTo12Hour } from '@/lib/clinicTimings';
import { formatCents, percentOf, toCentsInt } from '@/lib/money';

export interface PrintData {
  title: string;
  petName?: string;
  petAge?: string;
  petType?: string;
  petOwner?: string;
  date: string;
  sections: {
    label: string;
    items: { key: string; value: any }[];
  }[];
  totalAmount?: number; // INTEGER cents
  notes?: string;
}

export async function generateProfessionalPrint(data: PrintData): Promise<void> {
  try {
    const petInfo = data.petName ? `
      <div style="border-bottom: 1px solid #ddd; padding: 12px 0; margin-bottom: 16px;">
        <p style="margin: 4px 0;"><strong>Pet:</strong> ${data.petName} (${data.petType || 'N/A'})</p>
        ${data.petAge ? `<p style="margin: 4px 0;"><strong>Age:</strong> ${data.petAge}</p>` : ''}
        ${data.petOwner ? `<p style="margin: 4px 0;"><strong>Owner:</strong> ${data.petOwner}</p>` : ''}
      </div>
    ` : '';

    const sectionsHtml = data.sections.map(section => `
      <div style="margin-bottom: 16px;">
        <h4 style="margin: 8px 0; color: #333; border-bottom: 2px solid #007AFF; padding-bottom: 8px;">
          ${section.label}
        </h4>
        <table style="width: 100%; border-collapse: collapse;">
          ${section.items.map(item => `
            <tr style="border-bottom: 1px solid #eee;">
              <td style="padding: 8px; font-weight: bold; color: #666; width: 30%;">${item.key}</td>
              <td style="padding: 8px; color: #333;">${formatValue(item.value)}</td>
            </tr>
          `).join('')}
        </table>
      </div>
    `).join('');

    const totalHtml = data.totalAmount ? `
      <div style="margin-top: 20px; padding-top: 16px; border-top: 2px solid #007AFF;">
        <p style="font-size: 18px; font-weight: bold; color: #007AFF;">
          Total Amount: £ ${formatCents(data.totalAmount)}
        </p>
      </div>
    ` : '';

    const notesHtml = data.notes ? `
      <div style="margin-top: 16px; padding: 12px; background-color: #f5f5f5; border-radius: 4px;">
        <p style="margin: 4px 0;"><strong>Notes:</strong></p>
        <p style="margin: 4px 0; color: #666;">${data.notes}</p>
      </div>
    ` : '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #fff;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 24px;
            border-bottom: 3px solid #007AFF;
            padding-bottom: 16px;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            color: #007AFF;
          }
          .header p {
            margin: 8px 0 0 0;
            font-size: 12px;
            color: #999;
          }
          .content {
            max-width: 100%;
          }
          .footer {
            margin-top: 32px;
            text-align: center;
            font-size: 10px;
            color: #999;
            border-top: 1px solid #ddd;
            padding-top: 16px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${data.title}</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>

        ${petInfo}

        <div class="content">
          ${sectionsHtml}
          ${totalHtml}
          ${notesHtml}
        </div>

        <div class="footer">
          <p>This is an automatically generated document. Please verify the information before use.</p>
        </div>
      </body>
      </html>
    `;

    await Print.printAsync({ html });
  } catch (error) {
    Alert.alert('Print Error', 'Could not print the document. Please try again.');
    console.error('Print error:', error);
  }
}

function formatValue(value: any): string {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return 'None';
    return value.join(', ');
  }
  return String(value).trim() || 'N/A';
}

// Helper function to extract and format prescription data
export function formatPrescriptionForPrint(prescription: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  const medicationItems: { key: string; value: any }[] = [];
  
  // Support both new format (medications array) and old format (single medicine field)
  if (prescription.medications && Array.isArray(prescription.medications)) {
    prescription.medications.forEach((med: any, idx: number) => {
      const medDetails = [
        med.name || 'Unknown',
        med.form ? `Form: ${med.form}` : '',
        med.strength ? `Strength: ${med.strength}` : '',
        med.dosage ? `Dosage: ${med.dosage}` : '',
        med.frequency ? `Frequency: ${med.frequency}` : '',
        med.durationDays ? `Duration: ${med.durationDays} days` : ''
      ].filter(Boolean).join(' | ');
      
      medicationItems.push({
        key: `Medication ${idx + 1}`,
        value: medDetails
      });
    });
  } else if (prescription.medicine) {
    // Fallback to old format
    const medDetails = [
      prescription.medicine,
      prescription.dosage ? `Dosage: ${prescription.dosage}` : '',
      prescription.duration ? `Duration: ${prescription.duration}` : ''
    ].filter(Boolean).join(' | ');
    
    medicationItems.push({
      key: 'Medication',
      value: medDetails
    });
  }

  return {
    title: 'Prescription Report',
    petName,
    petAge,
    petType,
    petOwner,
    date: prescription.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Medications',
        items: medicationItems.length > 0 ? medicationItems : [{ key: 'Status', value: 'No medications prescribed' }]
      },
      ...(prescription.instructions ? [{
        label: 'Instructions',
        items: [{ key: 'General Instructions', value: prescription.instructions }]
      }] : []),
      {
        label: 'Status',
        items: [{ key: 'Prescription Status', value: prescription.status || 'active' }]
      },
      ...(prescription.prescribedBy ? [{
        label: 'Prescribed By',
        items: [{ key: 'Veterinarian', value: prescription.prescribedBy }]
      }] : [])
    ],
    notes: prescription.notes || ''
  };
}

// Helper function for diagnosis
export function formatDiagnosisForPrint(diagnosis: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  const reportDate = diagnosis.date
    ? `${diagnosis.date}${diagnosis.time ? ` ${diagnosis.time}` : ''}`
    : new Date().toISOString().split('T')[0];
  const subjectiveItems: { key: string; value: any }[] = [];
  if (diagnosis.subjective?.ownerReported) subjectiveItems.push({ key: 'Owner Report', value: diagnosis.subjective.ownerReported });
  if (diagnosis.subjective?.duration) subjectiveItems.push({ key: 'Duration', value: diagnosis.subjective.duration });
  if (diagnosis.subjective?.behavioralChanges) subjectiveItems.push({ key: 'Behavioral Changes', value: diagnosis.subjective.behavioralChanges });
  if (diagnosis.subjective?.appetiteActivity) subjectiveItems.push({ key: 'Appetite/Activity', value: diagnosis.subjective.appetiteActivity });

  const objectiveItems: { key: string; value: any }[] = [];
  if (diagnosis.objective?.vitals) objectiveItems.push({ key: 'Vitals', value: diagnosis.objective.vitals });
  if (diagnosis.objective?.examNotes) objectiveItems.push({ key: 'Exam Notes', value: diagnosis.objective.examNotes });
  if (diagnosis.objective?.observableSigns) objectiveItems.push({ key: 'Observable Signs', value: diagnosis.objective.observableSigns });

  return {
    title: 'Diagnosis Report',
    petName,
    petAge,
    petType,
    petOwner,
    date: reportDate,
    sections: [
      {
        label: 'Primary Diagnosis',
        items: [
          { key: 'Date', value: diagnosis.date || 'N/A' },
          { key: 'Time', value: diagnosis.time || 'N/A' },
          { key: 'Condition', value: diagnosis.diagnosis || 'N/A' },
          { key: 'Issue Type', value: diagnosis.issueType || 'N/A' },
          { key: 'Diagnosed By', value: diagnosis.diagnosedBy || 'N/A' }
        ]
      },
      {
        label: 'Visit Information',
        items: [
          { key: 'Visit Type', value: diagnosis.visitType || 'N/A' },
          { key: 'Reason for Visit', value: diagnosis.reasonForVisit || 'N/A' }
        ]
      },
      ...(subjectiveItems.length > 0 ? [{
        label: 'Subjective Findings',
        items: subjectiveItems
      }] : []),
      ...(objectiveItems.length > 0 ? [{
        label: 'Objective Findings',
        items: objectiveItems
      }] : []),
      ...(diagnosis.differentials && diagnosis.differentials.length > 0 ? [{
        label: 'Differential Diagnoses',
        items: [{ key: 'Possibilities', value: diagnosis.differentials.join(', ') }]
      }] : []),
      ...(diagnosis.diagnosticCertainty ? [{
        label: 'Diagnostic Certainty',
        items: [{ key: 'Certainty Level', value: diagnosis.diagnosticCertainty }]
      }] : []),
      ...(diagnosis.notes ? [{
        label: 'Clinical Notes',
        items: [{ key: 'Notes', value: diagnosis.notes }]
      }] : [])
    ]
  };
}

// Helper function for procedures
export function formatProcedureForPrint(procedure: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  return {
    title: 'Procedure Report',
    petName,
    petAge,
    petType,
    petOwner,
    date: procedure.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Procedure Details',
        items: [
          { key: 'Procedure Name', value: procedure.name || 'N/A' },
          { key: 'Category', value: procedure.category || 'N/A' },
          { key: 'Duration', value: procedure.durationMinutes ? `${procedure.durationMinutes} minutes` : 'N/A' },
          { key: 'Performed By', value: procedure.performedBy || 'N/A' }
        ]
      },
      ...(procedure.outcome ? [{
        label: 'Outcome',
        items: [{ key: 'Procedure Outcome', value: procedure.outcome }]
      }] : []),
      ...(procedure.clinicalNotes ? [{
        label: 'Clinical Notes',
        items: [{ key: 'Notes', value: procedure.clinicalNotes }]
      }] : []),
      ...(procedure.followUpNotes ? [{
        label: 'Follow-up Instructions',
        items: [{ key: 'Follow-up', value: procedure.followUpNotes }]
      }] : [])
    ],
    notes: procedure.description || ''
  };
}

// Helper function for vaccinations
export function formatVaccinationForPrint(vaccination: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  return {
    title: 'Vaccination Record',
    petName,
    petAge,
    petType,
    petOwner,
    date: vaccination.administeredDate || vaccination.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Vaccination Details',
        items: [
          { key: 'Vaccine Name', value: vaccination.vaccineName || 'N/A' },
          { key: 'Category', value: vaccination.category || 'N/A' },
          { key: 'Manufacturer', value: vaccination.manufacturer || 'N/A' },
          { key: 'Batch Number', value: vaccination.batchNumber || 'N/A' }
        ]
      },
      {
        label: 'Administration',
        items: [
          { key: 'Administered Date', value: vaccination.administeredDate || 'N/A' },
          { key: 'Administered By', value: vaccination.staffId || 'N/A' },
          { key: 'Injection Site', value: vaccination.injectionSite || 'N/A' }
        ]
      },
      ...(vaccination.nextDueDate || vaccination.expiryDate ? [{
        label: 'Schedule',
        items: [
          ...(vaccination.nextDueDate ? [{ key: 'Next Due Date', value: vaccination.nextDueDate }] : []),
          ...(vaccination.expiryDate ? [{ key: 'Expiry Date', value: vaccination.expiryDate }] : [])
        ]
      }] : []),
      {
        label: 'Status',
        items: [{ key: 'Vaccination Status', value: vaccination.status || 'given' }]
      },
      ...(vaccination.notes ? [{
        label: 'Notes',
        items: [{ key: 'Notes', value: vaccination.notes }]
      }] : [])
    ],
    ...(vaccination.cost ? { totalAmount: vaccination.cost } : {})
  };
}

// Helper function for appointments
export function formatAppointmentForPrint(appointment: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  return {
    title: 'Appointment Record',
    petName: appointment.petName || petName,
    petAge,
    petType: appointment.petSpecies || petType,
    petOwner: appointment.ownerName || petOwner,
    date: appointment.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Appointment Details',
        items: [
          { key: 'Date', value: appointment.date || 'N/A' },
          { key: 'Time', value: formatTimeTo12Hour(appointment.time) || 'N/A' },
          { key: 'Appointment Type', value: appointment.type || 'N/A' },
          { key: 'Assigned Staff', value: appointment.assignedStaff || 'TBD' }
        ]
      },
      {
        label: 'Patient Information',
        items: [
          { key: 'Pet Name', value: appointment.petName || 'N/A' },
          { key: 'Species', value: appointment.petSpecies || 'N/A' },
          { key: 'Owner Name', value: appointment.ownerName || 'N/A' }
        ]
      },
      {
        label: 'Status',
        items: [{ key: 'Appointment Status', value: appointment.status || 'scheduled' }]
      },
      ...(appointment.notes ? [{
        label: 'Notes',
        items: [{ key: 'Notes', value: appointment.notes }]
      }] : [])
    ]
  };
}

// Helper function for bills (already properly formatted, but using new function)
export function formatBillForPrint(bill: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  const items = bill.items || [];

  // Calculate discount and tax — all INTEGER cents, percents INTEGER hundredths.
  // (Falsy discountAmount falls through to the percent computation, as before.)
  const discountAmount = toCentsInt(bill.discountAmount || bill.discount || percentOf(bill.subtotal || 0, bill.discountPercent || 0));
  const taxAmount = percentOf((bill.subtotal || 0) - discountAmount, bill.taxPercent || 0);

  const itemsData = items.map((item: any) => ({
    key: item.description || 'Item',
    value: `Qty: ${item.quantity || 1} × £ ${formatCents(item.unitPrice || 0)}${item.discountAmount ? ` - Discount: £ ${formatCents(item.discountAmount)}` : ''} = £ ${formatCents(Math.max(0, ((item.quantity || 1) * toCentsInt(item.unitPrice || 0)) - toCentsInt(item.discountAmount || 0)))}`
  }));

  return {
    title: `${bill.type === 'invoice' ? 'Invoice' : 'Estimate'} - ${bill.ref || 'N/A'}`,
    petName,
    petAge,
    petType,
    petOwner,
    date: bill.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Bill Items',
        items: itemsData.length > 0 ? itemsData : [{ key: 'Status', value: 'No items' }]
      },
      {
        label: 'Summary',
        items: [
          { key: 'Subtotal', value: `£ ${formatCents(bill.subtotal || 0)}` },
          ...(discountAmount > 0 ? [
            { key: 'Discount', value: `£ ${formatCents(discountAmount)}` }
          ] : []),
          ...(taxAmount > 0 ? [
            { key: 'Tax', value: `£ ${formatCents(taxAmount)}` }
          ] : []),
          { key: 'Total', value: `£ ${formatCents(bill.total || 0)}` }
        ]
      }
    ],
    totalAmount: bill.total || 0,
    notes: bill.notes
  };
}

// Helper function for deworming
export function formatDewormingForPrint(deworming: any, petName?: string, petAge?: string, petType?: string, petOwner?: string): PrintData {
  return {
    title: 'Deworming Record',
    petName,
    petAge,
    petType,
    petOwner,
    date: deworming.date || new Date().toISOString().split('T')[0],
    sections: [
      {
        label: 'Deworming Details',
        items: [
          { key: 'Date', value: deworming.date || 'N/A' },
          { key: 'Administered By', value: deworming.staffId || 'N/A' },
          { key: 'Status', value: 'Completed' }
        ]
      },
      ...(deworming.cost || deworming.cost === 0 ? [{
        label: 'Cost',
        items: [{ key: 'Deworming Cost', value: `£ ${formatCents(deworming.cost)}` }]
      }] : []),
      ...(deworming.notes ? [{
        label: 'Notes',
        items: [{ key: 'Notes', value: deworming.notes }]
      }] : [])
    ],
    totalAmount: deworming.cost || 0
  };
}

