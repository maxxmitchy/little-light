import type { SessionMomentContext } from './aiService.ts';

export function getMomentInTimeZone(
  timeZone: string,
  now: Date = new Date(),
): SessionMomentContext {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const weekday = parts.find((part) => part.type === 'weekday')?.value;
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const dayOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday || '');
  if (dayOfWeek < 0 || !Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Unable to determine the current family-local time.');
  }
  return { dayOfWeek, hour };
}

export function isWithinAllowedHours(
  hour: number,
  allowedStartHour: number,
  allowedEndHour: number,
): boolean {
  if (
    !Number.isInteger(hour) || hour < 0 || hour > 23 ||
    !Number.isInteger(allowedStartHour) || allowedStartHour < 0 || allowedStartHour > 23 ||
    !Number.isInteger(allowedEndHour) || allowedEndHour < 0 || allowedEndHour > 23
  ) {
    return false;
  }
  return allowedStartHour <= allowedEndHour
    ? hour >= allowedStartHour && hour < allowedEndHour
    : hour >= allowedStartHour || hour < allowedEndHour;
}
