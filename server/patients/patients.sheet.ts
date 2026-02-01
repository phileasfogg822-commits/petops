import { sheets } from "../google/sheets";

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID!;
const SHEET = "patients";

export async function getPatients() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:Z`,
  });

  return res.data.values || [];
}

export async function addPatient(patient: any) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:Z`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        Date.now().toString(),
        patient.name,
        patient.type,
        patient.owner,
        new Date().toISOString(),
      ]],
    },
  });
}
