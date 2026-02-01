import { sheets } from "../google/sheets";

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID!;
const SHEET = "conversations";

export async function getConversations() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:Z`,
  });

  return res.data.values || [];
}

export async function addMessage(conversationId: string, message: string) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET}!A:Z`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        conversationId,
        message,
        new Date().toISOString(),
      ]],
    },
  });
}
