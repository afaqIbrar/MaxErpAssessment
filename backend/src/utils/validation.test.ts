import {
  validateDate,
  validateDateRange,
  calculateLeaveDays,
  checkDateOverlap,
  validateLeaveType,
  validateRequiredFields,
  ValidationError
} from './validation';
import { LeaveType } from '../types';

describe('Validation Utils', () => {
  describe('validateDate', () => {
    it('should accept valid future dates', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const dateString = futureDate.toISOString().split('T')[0];
      
      expect(validateDate(dateString)).toBe(true);
    });

    it('should accept today\'s date', () => {
      const today = new Date().toISOString().split('T')[0];
      expect(validateDate(today)).toBe(true);
    });

    it('should reject past dates', () => {
      const pastDate = '2020-01-01';
      expect(() => validateDate(pastDate)).toThrow(ValidationError);
      expect(() => validateDate(pastDate)).toThrow('Date cannot be in the past');
    });

    it('should reject invalid date format', () => {
      expect(() => validateDate('2025/01/01')).toThrow(ValidationError);
      expect(() => validateDate('2025/01/01')).toThrow('Invalid date format');
    });

    it('should reject invalid dates', () => {
      expect(() => validateDate('2025-13-01')).toThrow(ValidationError);
      expect(() => validateDate('2025-02-30')).toThrow(ValidationError);
    });
  });

  describe('validateDateRange', () => {
    it('should accept valid date range where start is before end', () => {
      expect(validateDateRange('2025-11-01', '2025-11-05')).toBe(true);
    });

    it('should accept valid date range where start equals end', () => {
      expect(validateDateRange('2025-11-01', '2025-11-01')).toBe(true);
    });

    it('should reject date range where start is after end', () => {
      expect(() => validateDateRange('2025-11-05', '2025-11-01')).toThrow(ValidationError);
      expect(() => validateDateRange('2025-11-05', '2025-11-01')).toThrow(
        'Start date must be before or equal to end date'
      );
    });
  });

  describe('calculateLeaveDays', () => {
    it('should calculate 1 day for same start and end date', () => {
      expect(calculateLeaveDays('2025-11-01', '2025-11-01')).toBe(1);
    });

    it('should calculate correct number of days for multi-day leave', () => {
      expect(calculateLeaveDays('2025-11-01', '2025-11-05')).toBe(5);
    });

    it('should calculate correct number of days across months', () => {
      expect(calculateLeaveDays('2025-10-30', '2025-11-02')).toBe(4);
    });
  });

  describe('checkDateOverlap', () => {
    it('should detect overlap when ranges completely overlap', () => {
      expect(checkDateOverlap('2025-11-01', '2025-11-05', '2025-11-01', '2025-11-05')).toBe(true);
    });

    it('should detect overlap when ranges partially overlap', () => {
      expect(checkDateOverlap('2025-11-01', '2025-11-05', '2025-11-03', '2025-11-07')).toBe(true);
    });

    it('should detect overlap when one range contains another', () => {
      expect(checkDateOverlap('2025-11-01', '2025-11-10', '2025-11-03', '2025-11-05')).toBe(true);
    });

    it('should not detect overlap when ranges are separate', () => {
      expect(checkDateOverlap('2025-11-01', '2025-11-05', '2025-11-06', '2025-11-10')).toBe(false);
    });

    it('should detect overlap when ranges touch', () => {
      expect(checkDateOverlap('2025-11-01', '2025-11-05', '2025-11-05', '2025-11-10')).toBe(true);
    });
  });

  describe('validateLeaveType', () => {
    it('should accept valid leave types', () => {
      expect(validateLeaveType(LeaveType.ANNUAL)).toBe(true);
      expect(validateLeaveType(LeaveType.SICK)).toBe(true);
      expect(validateLeaveType(LeaveType.CASUAL)).toBe(true);
      expect(validateLeaveType(LeaveType.UNPAID)).toBe(true);
    });

    it('should reject invalid leave types', () => {
      expect(() => validateLeaveType('INVALID')).toThrow(ValidationError);
      expect(() => validateLeaveType('vacation')).toThrow(ValidationError);
    });
  });

  describe('validateRequiredFields', () => {
    it('should pass when all required fields are present', () => {
      const obj = { name: 'John', email: 'john@example.com', age: 30 };
      expect(() => validateRequiredFields(obj, ['name', 'email'])).not.toThrow();
    });

    it('should throw error when required field is missing', () => {
      const obj = { name: 'John' };
      expect(() => validateRequiredFields(obj, ['name', 'email'])).toThrow(ValidationError);
      expect(() => validateRequiredFields(obj, ['name', 'email'])).toThrow('Missing required fields: email');
    });

    it('should throw error when required field is empty string', () => {
      const obj = { name: 'John', email: '   ' };
      expect(() => validateRequiredFields(obj, ['name', 'email'])).toThrow(ValidationError);
    });

    it('should throw error for multiple missing fields', () => {
      const obj = { name: 'John' };
      expect(() => validateRequiredFields(obj, ['email', 'phone'])).toThrow(ValidationError);
      expect(() => validateRequiredFields(obj, ['email', 'phone'])).toThrow('Missing required fields: email, phone');
    });
  });
});

