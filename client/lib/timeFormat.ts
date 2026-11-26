/**
 * Format 24-hour time string to 12-hour format with AM/PM
 * @param time24 - Time in HH:MM format (24-hour)
 * @returns Formatted time string in HH:MM AM/PM format
 */
export function format24To12(time24: string): string {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  let h = parseInt(hours, 10);
  const m = minutes;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

/**
 * Get local time in HH:MM format
 * @returns Current local time in HH:MM format
 */
export function getLocalTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get local date in YYYY-MM-DD format
 * @returns Current local date in YYYY-MM-DD format
 */
export function getLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format date and time with AM/PM
 * @param date - Date in YYYY-MM-DD format
 * @param time - Time in HH:MM format
 * @returns Formatted string like "2026-02-21 • 02:30 PM"
 */
export function formatDatetime(date: string, time: string): string {
  const time12 = format24To12(time);
  return `${date} • ${time12}`;
}

/**
 * Convert 12-hour time to 24-hour format
 * @param hour - Hour in 12-hour format (1-12)
 * @param minute - Minute (0-59)
 * @param period - AM or PM
 * @returns Time string in HH:MM format (24-hour)
 */
export function convert12To24(hour: number, minute: number, period: 'AM' | 'PM'): string {
  let h = hour;
  if (period === 'AM' && h === 12) {
    h = 0; // 12 AM is 00:00
  } else if (period === 'PM' && h !== 12) {
    h = h + 12; // PM times (except 12 PM)
  }
  return `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Parse 24-hour time to 12-hour components
 * @param time24 - Time in HH:MM format (24-hour)
 * @returns Object with hour (1-12), minute, and period (AM/PM)
 */
export function parse24To12(time24: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  if (!time24) return { hour: 12, minute: 0, period: 'PM' };
  const [hoursStr, minutesStr] = time24.split(':');
  let h = parseInt(hoursStr, 10);
  const m = parseInt(minutesStr, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  return { hour: h, minute: m, period };
}
