import {
  LeaveRequest,
  LeaveApplicationDto,
  LeaveApprovalDto,
  LeaveStatus,
  LeaveType,
  UserRole,
  LeaveSummary,
  LeaveBalance
} from '../types';
import { users, leaveBalances, leaveRequests } from '../data/mockData';
import {
  validateDate,
  validateDateRange,
  validateLeaveType,
  validateRequiredFields,
  ValidationError,
  checkDateOverlap,
  calculateLeaveDays
} from '../utils/validation';

export class LeaveService {
  /**
   * Apply for leave
   */
  static applyLeave(dto: LeaveApplicationDto): LeaveRequest {
    // Validate required fields
    validateRequiredFields(dto, ['employeeId', 'leaveType', 'startDate', 'endDate', 'reason']);

    // Validate employee exists
    const employee = users.find(u => u.id === dto.employeeId);
    if (!employee) {
      throw new ValidationError('Employee not found');
    }

    if (employee.role !== UserRole.EMPLOYEE) {
      throw new ValidationError('Only employees can apply for leave');
    }

    // Validate leave type
    validateLeaveType(dto.leaveType);

    // Validate dates
    validateDate(dto.startDate);
    validateDate(dto.endDate);
    validateDateRange(dto.startDate, dto.endDate);

    // Check for overlapping leave requests
    const hasOverlap = leaveRequests.some(lr => {
      return (
        lr.employeeId === dto.employeeId &&
        lr.status !== LeaveStatus.REJECTED &&
        checkDateOverlap(lr.startDate, lr.endDate, dto.startDate, dto.endDate)
      );
    });

    if (hasOverlap) {
      throw new ValidationError(
        'Leave request overlaps with an existing request'
      );
    }

    // Calculate leave days
    const leaveDays = calculateLeaveDays(dto.startDate, dto.endDate);

    // Check leave balance (only for paid leaves)
    if (dto.leaveType !== LeaveType.UNPAID) {
      const balance = this.getLeaveBalance(dto.employeeId);
      const availableDays = this.getAvailableDaysForType(balance, dto.leaveType);
      
      if (leaveDays > availableDays) {
        throw new ValidationError(
          `Insufficient leave balance. Available: ${availableDays} days, Requested: ${leaveDays} days`
        );
      }
    }

    // Create new leave request
    const newRequest: LeaveRequest = {
      id: `req${Date.now()}`,
      employeeId: dto.employeeId,
      employeeName: employee.name,
      leaveType: dto.leaveType,
      startDate: dto.startDate,
      endDate: dto.endDate,
      reason: dto.reason,
      status: LeaveStatus.PENDING,
      appliedAt: new Date().toISOString()
    };

    leaveRequests.push(newRequest);
    return newRequest;
  }

  /**
   * Get pending leave requests for a manager
   */
  static getPendingRequests(managerId: string): LeaveRequest[] {
    // Validate manager exists and has correct role
    const manager = users.find(u => u.id === managerId);
    if (!manager) {
      throw new ValidationError('Manager not found');
    }

    if (manager.role !== UserRole.MANAGER) {
      throw new ValidationError('Only managers can view pending requests');
    }

    // Get employees under this manager
    const employeeIds = users
      .filter(u => u.managerId === managerId)
      .map(u => u.id);

    // Return pending requests for those employees
    return leaveRequests.filter(
      lr => lr.status === LeaveStatus.PENDING && employeeIds.includes(lr.employeeId)
    );
  }

  /**
   * Approve or reject a leave request
   */
  static approveLeave(requestId: string, dto: LeaveApprovalDto): LeaveRequest {
    // Validate required fields
    validateRequiredFields(dto, ['managerId', 'status']);

    // Validate manager exists and has correct role
    const manager = users.find(u => u.id === dto.managerId);
    if (!manager) {
      throw new ValidationError('Manager not found');
    }

    if (manager.role !== UserRole.MANAGER) {
      throw new ValidationError('Only managers can approve/reject leave requests');
    }

    // Find the leave request
    const request = leaveRequests.find(lr => lr.id === requestId);
    if (!request) {
      throw new ValidationError('Leave request not found');
    }

    // Check if request is still pending
    if (request.status !== LeaveStatus.PENDING) {
      throw new ValidationError(
        `Leave request has already been ${request.status.toLowerCase()}`
      );
    }

    // Verify that the employee reports to this manager
    const employee = users.find(u => u.id === request.employeeId);
    if (!employee || employee.managerId !== dto.managerId) {
      throw new ValidationError(
        'You can only approve/reject leave requests for your direct reports'
      );
    }

    // If approving, check leave balance again
    if (dto.status === LeaveStatus.APPROVED && request.leaveType !== LeaveType.UNPAID) {
      const balance = this.getLeaveBalance(request.employeeId);
      const leaveDays = calculateLeaveDays(request.startDate, request.endDate);
      const availableDays = this.getAvailableDaysForType(balance, request.leaveType);

      if (leaveDays > availableDays) {
        throw new ValidationError(
          `Cannot approve: Insufficient leave balance. Available: ${availableDays} days, Requested: ${leaveDays} days`
        );
      }

      // Deduct leave balance
      this.deductLeaveBalance(request.employeeId, request.leaveType, leaveDays);
    }

    // Update the request
    request.status = dto.status;
    request.reviewedBy = dto.managerId;
    request.reviewedAt = new Date().toISOString();
    request.reviewComment = dto.comment;

    return request;
  }

  /**
   * Get leave balance for an employee
   */
  static getLeaveBalance(employeeId: string): LeaveBalance {
    const balance = leaveBalances.find(lb => lb.userId === employeeId);
    if (!balance) {
      // Return default balance if not found
      return {
        userId: employeeId,
        annual: 0,
        sick: 0,
        casual: 0
      };
    }
    return balance;
  }

  /**
   * Get monthly leave summary for an employee
   */
  static getMonthlySummary(employeeId: string, month: number, year: number): LeaveSummary {
    const employee = users.find(u => u.id === employeeId);
    if (!employee) {
      throw new ValidationError('Employee not found');
    }

    // Filter requests for the specified month and year
    const monthlyRequests = leaveRequests.filter(lr => {
      if (lr.employeeId !== employeeId) return false;

      const startDate = new Date(lr.startDate);
      return startDate.getMonth() + 1 === month && startDate.getFullYear() === year;
    });

    // Calculate totals
    let totalDays = 0;
    const byType: { [key in LeaveType]?: number } = {};
    const byStatus: { [key in LeaveStatus]?: number } = {};

    monthlyRequests.forEach(lr => {
      const days = calculateLeaveDays(lr.startDate, lr.endDate);
      
      totalDays += days;
      byType[lr.leaveType] = (byType[lr.leaveType] || 0) + days;
      byStatus[lr.status] = (byStatus[lr.status] || 0) + days;
    });

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return {
      month: monthNames[month - 1],
      year,
      employeeId,
      employeeName: employee.name,
      totalDays,
      byType,
      byStatus
    };
  }

  /**
   * Get available days for a specific leave type
   */
  private static getAvailableDaysForType(balance: LeaveBalance, leaveType: LeaveType): number {
    switch (leaveType) {
      case LeaveType.ANNUAL:
        return balance.annual;
      case LeaveType.SICK:
        return balance.sick;
      case LeaveType.CASUAL:
        return balance.casual;
      case LeaveType.UNPAID:
        return Infinity;
      default:
        return 0;
    }
  }

  /**
   * Deduct leave balance
   */
  private static deductLeaveBalance(
    employeeId: string,
    leaveType: LeaveType,
    days: number
  ): void {
    const balance = leaveBalances.find(lb => lb.userId === employeeId);
    if (!balance) return;

    switch (leaveType) {
      case LeaveType.ANNUAL:
        balance.annual -= days;
        break;
      case LeaveType.SICK:
        balance.sick -= days;
        break;
      case LeaveType.CASUAL:
        balance.casual -= days;
        break;
    }
  }

  /**
   * Get all leave requests for an employee
   */
  static getEmployeeLeaves(employeeId: string): LeaveRequest[] {
    return leaveRequests.filter(lr => lr.employeeId === employeeId);
  }
}

