import { storage } from './storage';

/**
 * Generates an auto-reference number for estimate bills or invoices
 * Format: CLINIC_INITIALS-MONTH_INITIALS-TYPE-SERIES_NUMBER
 * Example: PETP-JAN-EST-001 or PETP-JAN-INV-002
 * 
 * @param clinicName - The name of the clinic (e.g., "Pet Paradise")
 * @param type - The type of bill: 'EST' for estimate or 'INV' for invoice
 * @returns A promise that resolves to the generated reference number
 */
export async function generateBillReference(clinicName: string, type: 'EST' | 'INV' = 'EST'): Promise<string> {
  // Get first 4 letters of clinic name (uppercase)
  const clinicInitials = clinicName
    .replace(/\s+/g, '') // Remove spaces
    .substring(0, 4)
    .toUpperCase()
    .padEnd(4, 'X'); // Pad with 'X' if less than 4 chars

  // Get current month abbreviation (3 letters)
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const currentMonth = monthNames[new Date().getMonth()];

  // Get all existing bills (both estimates and invoices)
  const estimates = await storage.getEstimates();
  const invoices = await storage.getBills();
  const allBills = [...(estimates || []), ...(invoices || [])];

  // Get the current month's clinic bills of the specified type
  const billPrefix = `${clinicInitials}-${currentMonth}-${type}-`;
  const currentMonthBills = allBills.filter(
    (bill: any) => bill.ref && bill.ref.startsWith(billPrefix)
  );

  // Extract sequence numbers and find the highest
  let nextSequence = 0;
  if (currentMonthBills.length > 0) {
    const sequenceNumbers = currentMonthBills
      .map((bill: any) => {
        const parts = bill.ref.split('-');
        return parseInt(parts[parts.length - 1], 10);
      })
      .filter((num: number) => !isNaN(num));

    if (sequenceNumbers.length > 0) {
      nextSequence = Math.max(...sequenceNumbers) + 1;
    }
  }

  // Format sequence number with leading zeros (3 digits)
  const sequenceString = String(nextSequence).padStart(3, '0');

  // Build the final reference number
  const referenceNumber = `${clinicInitials}-${currentMonth}-${type}-${sequenceString}`;
  return referenceNumber;
}

/**
 * Backward compatibility function - generates estimate bill reference
 * @deprecated Use generateBillReference(clinicName, 'EST') instead
 * @param clinicName - The name of the clinic
 * @returns Promise<string> - The generated reference number
 */
export async function generateEstimateBillReference(clinicName: string): Promise<string> {
  return generateBillReference(clinicName, 'EST');
}

/**
 * Generates an invoice reference number
 * @param clinicName - The name of the clinic
 * @returns Promise<string> - The generated reference number
 */
export async function generateInvoiceReference(clinicName: string): Promise<string> {
  return generateBillReference(clinicName, 'INV');
}

/**
 * Retrieves a bill by its reference number (works for both estimates and invoices)
 * Supports partial matching for instant search (e.g., searching "PETP-JAN" will match all PETP-JAN bills)
 * @param referenceNumber - The bill reference number or partial reference (e.g., "PETP-JAN-EST-001" or "PETP-JAN")
 * @param exactMatch - If true, requires exact match; if false, allows partial matching
 * @returns Array of matching bills (estimate or invoice) with all details, sorted by date
 */
export async function searchBillByReference(referenceNumber: string, exactMatch: boolean = false): Promise<any[]> {
  const estimates = await storage.getEstimates();
  const invoices = await storage.getBills();
  const allBills = [...(estimates || []), ...(invoices || [])];

  let matches = [];
  
  if (exactMatch) {
    matches = allBills.filter((bill: any) => bill.ref === referenceNumber);
  } else {
    // Partial/instant search - match bills that start with the reference
    const searchUpper = referenceNumber.toUpperCase();
    matches = allBills.filter((bill: any) => 
      bill.ref && bill.ref.toUpperCase().startsWith(searchUpper)
    );
  }

  return matches
    .map((bill: any) => ({
      ...bill,
      items: bill.items || [],
      discountPercent: bill.discountPercent || 0,
      discountAmount: bill.discountAmount || 0,
      taxPercent: bill.taxPercent || 0,
      subtotal: bill.subtotal || 0,
      total: bill.total || 0,
      status: bill.status || 'draft',
      responsible: bill.responsible || '',
      notes: bill.notes || '',
      payments: bill.payments || [],
      date: bill.date || new Date().toISOString().split('T')[0],
    }))
    .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Retrieves an estimate bill by its reference number (backward compatible)
 * @deprecated Use searchBillByReference instead
 * @param referenceNumber - The estimate bill reference number
 * @returns The first matching estimate bill or null
 */
export async function getEstimateByReference(referenceNumber: string): Promise<any | null> {
  const results = await searchBillByReference(referenceNumber, true);
  return results.length > 0 ? results[0] : null;
}

/**
 * Retrieves all estimate bills for a given clinic (by clinic name)
 * @param clinicName - The name of the clinic
 * @returns Array of estimate bills for the clinic, sorted by date (newest first)
 */
export async function getEstimatesByClinic(clinicName: string): Promise<any[]> {
  const clinicInitials = clinicName
    .replace(/\s+/g, '')
    .substring(0, 4)
    .toUpperCase()
    .padEnd(4, 'X');

  const estimates = await storage.getEstimates();
  return estimates
    .filter((est: any) => est.ref && est.ref.startsWith(clinicInitials))
    .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Utility to format estimate bill reference for display
 * @param referenceNumber - The reference number to format
 * @returns Formatted display string
 */
export function formatEstimateReference(referenceNumber: string): string {
  // Already formatted, just return as-is
  // Format is: CLINIC-MONTH-EST-NUMBER (e.g., PETP-JAN-EST-001)
  return referenceNumber;
}

/**
 * Parses estimate bill reference into its components
 * @param referenceNumber - The reference number to parse
 * @returns Object with clinic, month, and sequence number, or null if invalid
 */
export function parseEstimateReference(referenceNumber: string): { clinic: string; month: string; sequence: number } | null {
  const parts = referenceNumber.split('-');
  if (parts.length !== 4 || parts[2] !== 'EST') {
    return null;
  }
  
  return {
    clinic: parts[0],
    month: parts[1],
    sequence: parseInt(parts[3], 10),
  };
}
