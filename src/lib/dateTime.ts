// Utility functions for US Eastern Time (South Carolina, USA - America/New_York)

export const SC_TIMEZONE = 'America/New_York';

/**
 * Returns today's date formatted as YYYY-MM-DD in South Carolina local time.
 */
export function getTodayInSouthCarolina(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: SC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(new Date());
}

/**
 * Formats a date or timestamp in South Carolina time.
 */
export function formatDateTimeInSC(
  dateInput: Date | any,
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateInput) return '';
  const date = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleString(locale, {
    timeZone: SC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    ...options
  });
}

/**
 * Formats just the date portion in South Carolina time.
 */
export function formatDateInSC(
  dateInput: Date | any,
  locale: string = 'en-US'
): string {
  if (!dateInput) return '';
  const date = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString(locale, {
    timeZone: SC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

/**
 * Formats just the time portion in South Carolina time (e.g., 02:30 PM).
 */
export function formatTimeInSC(
  dateInput: Date | any,
  locale: string = 'en-US'
): string {
  if (!dateInput) return '';
  const date = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleTimeString(locale, {
    timeZone: SC_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Safely parses a "YYYY-MM-DD" date string and returns the day of the week (0 = Sunday ... 6 = Saturday)
 * without timezone drift.
 */
export function getDayOfWeekFromDateString(dateStr: string): number {
  const iso = parseAnyDateToISO(dateStr);
  if (!iso) return 0;
  const parts = iso.split('-');
  if (parts.length !== 3) return 0;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const d = new Date(year, month, day, 12, 0, 0); // Noon avoids daylight saving boundaries
  return d.getDay();
}

/**
 * Returns a Date object whose year/month/day/hours reflect current South Carolina local time.
 */
export function getNowInSouthCarolina(): Date {
  const iso = getTodayInSouthCarolina();
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/**
 * Converts a Firestore timestamp, Date, or ISO string to YYYY-MM-DD in South Carolina timezone.
 */
export function formatTimestampToISOInSC(dateInput: Date | any): string {
  if (!dateInput) return '';
  const date = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
  if (isNaN(date.getTime())) return '';
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: SC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(date);
}

/**
 * Normalizes any supported date string ("YYYY-MM-DD" or "MM/DD/YYYY", with fallback for >12 day first)
 * into canonical "YYYY-MM-DD". Returns '' if invalid.
 */
export function parseAnyDateToISO(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();

  // YYYY-MM-DD
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10);
    const d = parseInt(isoMatch[3], 10);
    if (y >= 1900 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return '';
  }

  // MM/DD/YYYY (strictly US format, unless first part > 12 which indicates legacy DD/MM/YYYY)
  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slashMatch) {
    const p1 = parseInt(slashMatch[1], 10);
    const p2 = parseInt(slashMatch[2], 10);
    const y = parseInt(slashMatch[3], 10);
    let m = p1;
    let d = p2;
    if (p1 > 12 && p2 <= 12) {
      d = p1;
      m = p2;
    }
    if (y >= 1900 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  return '';
}

/**
 * Formats any supported date string into US "MM/DD/YYYY".
 */
export function formatISOToMMDDYYYY(raw?: string): string {
  if (!raw) return '';
  const iso = parseAnyDateToISO(raw);
  if (!iso) return raw;
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

/**
 * Formats any supported date string into US "MM/DD".
 */
export function formatISOToMMDD(raw?: string): string {
  if (!raw) return '';
  const iso = parseAnyDateToISO(raw);
  if (!iso) return raw;
  const [, m, d] = iso.split('-');
  return `${m}/${d}`;
}
