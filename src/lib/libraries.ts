const SPREADSHEET_ID = '1M-0F9KgUrsooKOjV96dqKUWlD0Gu_6vjE3ZbWJJlg_g';
const SHEET_RANGE = 'Libraries!A2:E1000';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export const SHEET_EDIT_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;

export interface LittleLibrary {
  name: string;
  lat: number;
  lng: number;
  address: string;
  notes: string;
}

export class LibrariesApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'LibrariesApiError';
    this.status = status;
  }
}

/** Row order matches the sheet's columns: Name, Latitude, Longitude, Address, Notes. */
function toLibrary(row: string[]): LittleLibrary | null {
  const [name, latStr, lngStr, address = '', notes = ''] = row;
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { name, lat, lng, address, notes };
}

export async function fetchLibraries(): Promise<LittleLibrary[]> {
  const apiKey = import.meta.env.GOOGLE_SHEETS_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_SHEETS_API_KEY is not set');
  }

  const url = new URL(`${SHEETS_API_BASE}/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_RANGE)}`);
  url.searchParams.set('key', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new LibrariesApiError(response.status, `Google Sheets API error: ${response.status}`);
  }

  const data = (await response.json()) as { values?: string[][] };
  return (data.values ?? []).map(toLibrary).filter((library): library is LittleLibrary => library !== null);
}
