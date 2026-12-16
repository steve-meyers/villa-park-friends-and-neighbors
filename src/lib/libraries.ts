const SPREADSHEET_ID = '1M-0F9KgUrsooKOjV96dqKUWlD0Gu_6vjE3ZbWJJlg_g';
const SHEET_RANGE = 'Sheet1!A2:E1000';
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

// Degrees, then optional minutes and seconds, e.g. 39°43'56.1" or 105° 2' 14.7" W.
// Accepts the curly/prime quote marks that phones and Google Sheets autocorrect to.
const DMS_PATTERN =
  /^([+-])?(\d+(?:\.\d+)?)°(?:(\d+(?:\.\d+)?)['′’])?(?:(\d+(?:\.\d+)?)(?:["″”]|''|′′))?([NSEW])?$/i;

/**
 * Reads a coordinate typed into the sheet either as decimal degrees
 * (39.73225, -105.03742) or as degrees-minutes-seconds (39°43'56.1",
 * -105°02'14.7", or 105°02'14.7"W), which is what some map apps copy.
 * Returns null for anything else so a typo drops that one row rather than
 * misplacing its pin.
 */
export function parseCoordinate(value: string | undefined): number | null {
  const text = (value ?? '').replace(/\s+/g, '');
  if (!text) return null;

  const decimal = Number(text);
  if (Number.isFinite(decimal)) return decimal;

  const match = DMS_PATTERN.exec(text);
  if (!match) return null;
  const [, sign, degrees, minutes = '0', seconds = '0', hemisphere = ''] = match;
  if (Number(minutes) >= 60 || Number(seconds) >= 60) return null;
  const magnitude = Number(degrees) + Number(minutes) / 60 + Number(seconds) / 3600;
  const negative = sign === '-' || /^[SW]$/i.test(hemisphere);
  return negative ? -magnitude : magnitude;
}

/** Row order matches the sheet's columns: Name, Latitude, Longitude, Address, Notes. */
function toLibrary(row: string[]): LittleLibrary | null {
  const [name, latStr, lngStr, address = '', notes = ''] = row;
  if (!name) return null;
  const lat = parseCoordinate(latStr);
  const lng = parseCoordinate(lngStr);
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    // Shows up in the Netlify function logs, so a typo in the sheet is findable.
    console.warn(`Skipping little library "${name}": couldn't read coordinates "${latStr}", "${lngStr}"`);
    return null;
  }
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
