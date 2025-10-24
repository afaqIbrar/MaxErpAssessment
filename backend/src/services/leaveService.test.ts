import { LeaveService } from './leaveService';
import { LeaveApplicationDto, LeaveApprovalDto, LeaveStatus, LeaveType } from '../types';
import { ValidationError } from '../utils/validation';
import { users, leaveBalances, leaveRequests } from '../data/mockData';

describe('LeaveService', () => {
  // Helper to get a future date
  const getFutureDate = (daysFromNow: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  };

  describe('applyLeave', () => {
    it('should successfully create a leave request with valid data', () => {
      const dto: LeaveApplicationDto = {
        employeeId: 'emp2',
        leaveType: LeaveType.ANNUAL,
        startDate: getFutureDate(10),
        endDate: getFutureDate(12),
        reason: 'Personal work'
      };

      const initialCount = leaveRequests.length;
      const result = LeaveService.applyLeave(dto);

      expect(result).toBeDefined();
      expect(result.employeeId).toBe('emp2');
      expect(result.leaveType).toBe(LeaveType.ANNUAL);
      expect(result.status).toBe(LeaveStatus.PENDING);
      expect(leaveRequests.length).toBe(initialCount + 1);
    });

    it('should throw error when required fields are missing', () => {
      const dto = {
        employeeId: 'emp1',
        leaveType: LeaveType.ANNUAL
      } as LeaveApplicationDto;

      expect(() => LeaveService.applyLeave(dto)).toThrow(ValidationError);
    });

    it('should throw error when employee does not exist', () => {
      const dto: LeaveApplicationDto = {
        employeeId: 'nonexistent',
        leaveType: LeaveType.ANNUAL,
        startDate: getFutureDate(10),
        endDate: getFutureDate(12),
        reason: 'Test'
      };

      expect(() => LeaveService.applyLeave(dto)).toThrow('Employee not found');
    });

    it('should throw error when non-employee tries to apply', () => {
      const dto: LeaveApplicationDto = {
        employeeId: 'mgr1',
        leaveType: LeaveType.ANNUAL,
        startDate: getFutureDate(10),
        endDate: getFutureDate(12),
        reason: 'Test'
      };

      expect(() => LeaveService.applyLeave(dto)).toThrow('Only employees can apply for leave');
    });

    it('should throw error for invalid leave type', () => {
      const dto = {
        employeeId: 'emp1',
        leaveType: 'INVALID',
        startDate: getFutureDate(10),
        endDate: getFutureDate(12),
        reason: 'Test'
      } as any;

      expect(() => LeaveService.applyLeave(dto)).toThrow(ValidationError);
    });

    it('should throw error for past dates', () => {
      const dto: LeaveApplicationDto = {
        employeeId: 'emp1',
        leaveType: LeaveType.ANNUAL,
        startDate: '2020-01-01',
        endDate: '2020-01-05',
        reason: 'Test'
      };

      expect(() => LeaveService.applyLeave(dto)).toThrow('Date cannot be in the past');
    });

    it('should throw error when start date is after end date', () => {
      const dto: LeaveApplicationDto = {
        employeeId: 'emp1',
        leaveType: LeaveType.ANNUAL,
        startDate: getFutureDate(12),
        endDate: getFutureDate(10),
        reason: 'Test'
      };

      expect(() => LeaveService.applyLeave(dto)).toThrow('Start date must be before or equal to end date');
    });
  });

  describe('getPendingRequests', () => {
    it('should return pending requests for a valid manager', () => {
      const result = LeaveService.getPendingRequests('mgr1');
      
      expect(Array.isArray(result)).toBe(true);
      result.forEach(req => {
        expect(req.status).toBe(LeaveStatus.PENDING);
        const employee = users.find(u => u.id === req.employeeId);
        expect(employee?.managerId).toBe('mgr1');
      });
    });

    it('should throw error when manager does not exist', () => {
      expect(() => LeaveService.getPendingRequests('nonexistent')).toThrow('Manager not found');
    });

    it('should throw error when non-manager tries to view pending requests', () => {
      expect(() => LeaveService.getPendingRequests('emp1')).toThrow('Only managers can view pending requests');
    });

    it('should return empty array when no pending requests exist', () => {
      const result = LeaveService.getPendingRequests('mgr2');
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('approveLeave', () => {
    it('should throw error when manager does not exist', () => {
      const dto: LeaveApprovalDto = {
        managerId: 'nonexistent',
        status: LeaveStatus.APPROVED
      };

      expect(() => LeaveService.approveLeave('req1', dto)).toThrow('Manager not found');
    });

    it('should throw error when non-manager tries to approve', () => {
      const dto: LeaveApprovalDto = {
        managerId: 'emp1',
        status: LeaveStatus.APPROVED
      };

      expect(() => LeaveService.approveLeave('req1', dto)).toThrow('Only managers can approve/reject leave requests');
    });

    it('should throw error when leave request does not exist', () => {
      const dto: LeaveApprovalDto = {
        managerId: 'mgr1',
        status: LeaveStatus.APPROVED
      };

      expect(() => LeaveService.approveLeave('nonexistent', dto)).toThrow('Leave request not found');
    });

    it('should throw error when request is already processed', () => {
      const dto: LeaveApprovalDto = {
        managerId: 'mgr1',
        status: LeaveStatus.APPROVED
      };

      expect(() => LeaveService.approveLeave('req2', dto)).toThrow('Leave request has already been approved');
    });
  });

  describe('getLeaveBalance', () => {
    it('should return leave balance for existing employee', () => {
      const balance = LeaveService.getLeaveBalance('emp1');
      
      expect(balance).toBeDefined();
      expect(balance.userId).toBe('emp1');
      expect(balance.annual).toBeGreaterThanOrEqual(0);
      expect(balance.sick).toBeGreaterThanOrEqual(0);
      expect(balance.casual).toBeGreaterThanOrEqual(0);
    });

    it('should return default balance for employee without balance', () => {
      const balance = LeaveService.getLeaveBalance('mgr1');
      
      expect(balance).toBeDefined();
      expect(balance.userId).toBe('mgr1');
      expect(balance.annual).toBe(0);
      expect(balance.sick).toBe(0);
      expect(balance.casual).toBe(0);
    });
  });

  describe('getMonthlySummary', () => {
    it('should return monthly summary for an employee', () => {
      const summary = LeaveService.getMonthlySummary('emp1', 11, 2025);
      
      expect(summary).toBeDefined();
      expect(summary.employeeId).toBe('emp1');
      expect(summary.employeeName).toBe('John Doe');
      expect(summary.month).toBe('November');
      expect(summary.year).toBe(2025);
      expect(summary.totalDays).toBeGreaterThanOrEqual(0);
      expect(summary.byType).toBeDefined();
      expect(summary.byStatus).toBeDefined();
    });

    it('should throw error when employee does not exist', () => {
      expect(() => LeaveService.getMonthlySummary('nonexistent', 10, 2025)).toThrow('Employee not found');
    });

    it('should return zero days when no leaves in specified month', () => {
      const summary = LeaveService.getMonthlySummary('emp3', 1, 2025);
      
      expect(summary.totalDays).toBe(0);
      expect(Object.keys(summary.byType).length).toBe(0);
      expect(Object.keys(summary.byStatus).length).toBe(0);
    });
  });

  describe('getEmployeeLeaves', () => {
    it('should return all leaves for an employee', () => {
      const leaves = LeaveService.getEmployeeLeaves('emp1');
      
      expect(Array.isArray(leaves)).toBe(true);
      leaves.forEach(leave => {
        expect(leave.employeeId).toBe('emp1');
      });
    });

    it('should return empty array when employee has no leaves', () => {
      const leaves = LeaveService.getEmployeeLeaves('emp3');
      
      expect(Array.isArray(leaves)).toBe(true);
      expect(leaves.length).toBe(0);
    });
  });
});

