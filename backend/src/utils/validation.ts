import { LeaveType } from '../types';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validates if a date string is valid and not in the past
 * @param dateString - Date string in YYYY-MM-DD format
 * @returns true if valid
 * @throws ValidationError if invalid
 */
export function validateDate(dateString: string): boolean {
  // Check if date string matches YYYY-MM-DD format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    throw new ValidationError('Invalid date format. Use YYYY-MM-DD');
  }

  const date = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    throw new ValidationError('Invalid date');
  }

  // Check if date is not in the past (considering only the date part, not time)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  
  if (date < today) {
    throw new ValidationError('Date cannot be in the past');
  }

  return true;
}

/**
 * Validates if start date is before or equal to end date
 * @param startDate - Start date string
 * @param endDate - End date string
 * @returns true if valid
 * @throws ValidationError if invalid
 */
export function validateDateRange(startDate: string, endDate: string): boolean {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    throw new ValidationError('Start date must be before or equal to end date');
  }

  return true;
}

/**
 * Calculates the number of days between two dates (inclusive)
 * @param startDate - Start date string
 * @param endDate - End date string
 * @returns Number of days
 */
export function calculateLeaveDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1; // +1 to make it inclusive
}

/**
 * Checks if two date ranges overlap
 * @param start1 - First range start date
 * @param end1 - First range end date
 * @param start2 - Second range start date
 * @param end2 - Second range end date
 * @returns true if dates overlap
 */
export function checkDateOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = new Date(start1);
  const e1 = new Date(end1);
  const s2 = new Date(start2);
  const e2 = new Date(end2);

  return s1 <= e2 && s2 <= e1;
}

/**
 * Validates leave type
 * @param leaveType - Leave type to validate
 * @returns true if valid
 * @throws ValidationError if invalid
 */
export function validateLeaveType(leaveType: string): boolean {
  if (!Object.values(LeaveType).includes(leaveType as LeaveType)) {
    throw new ValidationError(
      `Invalid leave type. Must be one of: ${Object.values(LeaveType).join(', ')}`
    );
  }
  return true;
}

/**
 * Validates required fields in an object
 * @param obj - Object to validate
 * @param requiredFields - Array of required field names
 * @throws ValidationError if any required field is missing
 */
export function validateRequiredFields(
  obj: any,
  requiredFields: string[]
): void {
  const missingFields = requiredFields.filter(
    field => !obj[field] || (typeof obj[field] === 'string' && obj[field].trim() === '')
  );

  if (missingFields.length > 0) {
    throw new ValidationError(
      `Missing required fields: ${missingFields.join(', ')}`
    );
  }
}

