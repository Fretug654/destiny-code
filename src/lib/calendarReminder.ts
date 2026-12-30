import { SITE_URL } from '@/lib/siteUrl';

/** Escape text for iCalendar: , ; \ and newlines */
function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
}

/** Format date as UTC yyyymmddThhmmssZ */
function formatDtStamp(now: Date): string {
  return now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/** Format all-day date as yyyymmdd (local calendar date, not UTC) */
function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/** Add days to a date (returns new Date) */
function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Get next upcoming birthday (today counts; Feb 29 -> Feb 28 in non-leap) */
function getNextBirthday(month: number, day: number, now: Date): Date {
  const year = now.getFullYear();
  let candidate = new Date(year, month - 1, day);
  // Handle Feb 29 in non-leap years
  if (month === 2 && day === 29 && candidate.getMonth() !== 1) {
    candidate = new Date(year, 1, 28);
  }
  if (candidate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    const nextYear = year + 1;
    candidate = new Date(nextYear, month - 1, day);
    if (month === 2 && day === 29 && candidate.getMonth() !== 1) {
      candidate = new Date(nextYear, 1, 28);
    }
  }
  return candidate;
}

/** Generate random UID suffix */
function randomUid(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export function buildBirthdayIcs(month: number, day: number, now: Date): string {
  const nextBday = getNextBirthday(month, day, now);
  const dtStart = formatDate(nextBday);
  const dtEnd = formatDate(addDays(nextBday, 1));
  const uid = `${randomUid()}@destiny-code`;
  const dtStamp = formatDtStamp(now);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Destiny Code//ZH-TW',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcs('天命密碼・雙曆反差｜生日快樂，來看新的個人流年')}`,
    `DESCRIPTION:${escapeIcs('你的陽曆生日到了！打開天命密碼・雙曆反差查看新一年的個人流年運勢與反差指數。')}`,
    `URL:${SITE_URL}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-P1D',
    `DESCRIPTION:${escapeIcs('明天就是你的生日了，記得來看新的個人流年運勢！')}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function buildMonthlyIcs(now: Date): string {
  const uid = `${randomUid()}@destiny-code`;
  const dtStamp = formatDtStamp(now);

  // Next 1st of month
  let firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  if (firstOfMonth < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    firstOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }
  const dtStart = formatDate(firstOfMonth);
  const dtEnd = formatDate(addDays(firstOfMonth, 1));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Destiny Code//ZH-TW',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    'RRULE:FREQ=MONTHLY;BYMONTHDAY=1',
    `SUMMARY:${escapeIcs('天命密碼・雙曆反差｜本月雙曆運勢更新了')}`,
    `DESCRIPTION:${escapeIcs('新的一個月開始了，打開天命密碼・雙曆反差查看本月雙曆運勢與關鍵提醒。')}`,
    `URL:${SITE_URL}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT9H',
    `DESCRIPTION:${escapeIcs('早上 9 點了，本月雙曆運勢已更新，快來看看！')}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadIcs(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}