import * as Print from 'expo-print';
let Sharing: any;
try {
  // optional import to avoid runtime error if not installed
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Sharing = require('expo-sharing');
} catch (e) {
  Sharing = null;
}

import { buildReportHtml } from './reportBuilder';
import type { PatientRecord } from '../types/reportTypes';

export async function printClientReport(data: PatientRecord | { html: string }, opts?: { mode?: 'detailed' | 'simple'; share?: boolean }) {
  let html = '';

  // Check if data is already HTML string (from preview)
  if (data && typeof data === 'object' && 'html' in data) {
    html = (data as { html: string }).html;
  } else {
    // Build final HTML from data object
    html = buildReportHtml(data as PatientRecord);
  }

  try {
    // Generate PDF
    const { uri } = await Print.printToFileAsync({ html, base64: false });

    // Share if requested
    if (opts?.share && Sharing?.isAvailableAsync?.()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Medical Report',
      });
    }

    return { uri };
  } catch (e) {
    console.error('Print/Share failed:', e);
    throw e;
  }
}

export default printClientReport;
