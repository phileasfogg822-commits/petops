const fs = require('fs');
const path = require('path');

const outFile = path.join(__dirname, 'output_report_2026-01-31.html');

// Use shared builder to ensure template replacements are consistent
const { buildReportHtml } = require('../client/lib/reportBuilder');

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
    petWeight: '4',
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
      reasonForVisit: 'Limping and reduced weight bearing on right hind leg.',
      subjective: { ownerReported: 'Symptoms began three days ago after outdoor activity.' },
      objective: { vitals: 'Temp N/A' },
      notes: ''
    }
  ],
  procedures: [
    {
      id: 'p1',
      date: '2026-01-31',
      name: 'Ovariohysterectomy (Spay)',
      description: 'Standard surgical approach followed under general anesthesia. Procedure completed without complications.'
    }
  ],
  prescriptions: [
    {
      id: 'r1',
      date: '2026-01-31',
      medications: [
        { id: 'm1', name: 'Amoxicillin 500mg', dosage: '500mg', frequency: '1 tablet twice daily', durationDays: 7 }
      ],
      instructions: 'Give with food. Finish full course.'
    }
  ],
  vaccinations: [
    { id: 'v1', date: '2026-01-15', items: [{ vaccineName: 'DHPP (VANGUARD Plus5 L4)' }] },
    { id: 'v2', date: '2026-01-10', items: [{ vaccineName: 'Rabies Booster' }] }
  ],
  deworming: []
};

const html = buildReportHtml(data);
fs.writeFileSync(outFile, html, 'utf8');
console.log('Generated report written to', outFile);
