import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date, pattern = 'MMM d, yyyy') => {
  if (!date) return '';
  try {
    return format(new Date(date), pattern);
  } catch {
    return '';
  }
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

export const getDueDateStatus = (dueDate) => {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  if (isPast(date) && !isToday(date)) return 'overdue';
  if (isToday(date)) return 'today';
  if (isTomorrow(date)) return 'tomorrow';
  return 'upcoming';
};

export const DUE_DATE_STYLES = {
  overdue: 'text-coral-500 bg-coral-50',
  today: 'text-amber-600 bg-amber-50',
  tomorrow: 'text-ink-500 bg-ink-50',
  upcoming: 'text-ink-400 bg-paper-100',
};
