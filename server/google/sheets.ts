// Minimal placeholder for Google Sheets client to satisfy server-side type-checks.
// Replace with real `google.sheets({ version: 'v4', auth })` usage in production.
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID || '';
const SHEET = 'users';

const sheets: any = {
  spreadsheets: {
    values: {
      get: async (_opts: any) => ({ data: { values: [] } }),
      append: async (_opts: any) => ({}),
    },
  },
};

export async function findUserByEmail(email: string) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:E`,
  });

  const rows = res.data.values || [];
  return rows.find((row: any) => row[1] === email);
}

export async function createUser(
  email: string,
  passwordHash: string,
  role = 'user',
) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:E`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[Date.now().toString(), email, passwordHash, role, new Date().toISOString()]],
    },
  });
}

export { sheets };
