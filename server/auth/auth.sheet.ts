import { sheets } from "../google/sheets";

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID!;
const USERS_SHEET = "users";

export async function findUserByEmail(email: string) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${USERS_SHEET}!A:E`,
  });

  const rows = res.data.values || [];
  return rows.find((row: any) => row[1] === email);
}

export async function createUser(user: {
  email: string;
  passwordHash: string;
  role: string;
}) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${USERS_SHEET}!A:E`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        Date.now().toString(),
        user.email,
        user.passwordHash,
        user.role,
        new Date().toISOString()
      ]],
    },
  });
}
