import { google } from 'googleapis';

export interface BirthdayEntry {
  name: string;
  date: string; // Format: MM/DD or MM/DD/YYYY
  month: number;
  day: number;
}

export async function getBirthdays(
  sheetId: string,
  sheetName: string
): Promise<BirthdayEntry[]> {
  const auth = new google.auth.GoogleAuth({
    keyFile: './service-account.json',
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  try {
    // Escape single quotes in sheet name and wrap in single quotes if it contains special characters
    const escapedSheetName = sheetName.includes("'")
      ? sheetName.replace(/'/g, "''")
      : sheetName;
    const quotedSheetName = /[[\] ]/.test(sheetName)
      ? `'${escapedSheetName}'`
      : escapedSheetName;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${quotedSheetName}!A2:B`, // Assumes headers in row 1
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.log('No birthday data found.');
      return [];
    }

    const birthdays: BirthdayEntry[] = [];

    for (const row of rows) {
      const [name, date] = row;

      if (!name || !date) {
        continue;
      }

      // Parse date (expecting MM/DD or MM/DD/YYYY format)
      const dateParts = date.trim().split('/');
      if (dateParts.length < 2 || dateParts.length > 3) {
        console.warn(`Invalid date format for ${name}: ${date}`);
        continue;
      }

      const month = parseInt(dateParts[0], 10);
      const day = parseInt(dateParts[1], 10);
      // Year is optional (dateParts[2]), but we don't need it for birthday announcements

      if (isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > 31) {
        console.warn(`Invalid date values for ${name}: ${date}`);
        continue;
      }

      birthdays.push({
        name: name.trim(),
        date: date.trim(),
        month,
        day,
      });
    }

    return birthdays;
  } catch (error) {
    console.error('Error reading from Google Sheets:', error);
    throw error;
  }
}

export function getTodaysBirthdays(birthdays: BirthdayEntry[]): BirthdayEntry[] {
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // getMonth() returns 0-11
  const currentDay = now.getDate();

  return birthdays.filter(
    (birthday) => birthday.month === currentMonth && birthday.day === currentDay
  );
}
