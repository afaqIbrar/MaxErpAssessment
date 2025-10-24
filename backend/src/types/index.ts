export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER'
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum LeaveType {
  ANNUAL = 'ANNUAL',
  SICK = 'SICK',
  CASUAL = 'CASUAL',
  UNPAID = 'UNPAID'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  managerId?: string;
}

export interface LeaveBalance {
  userId: string;
  annual: number;
  sick: number;
  casual: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  appliedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComment?: string;
}

export interface LeaveApplicationDto {
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveApprovalDto {
  managerId: string;
  status: LeaveStatus.APPROVED | LeaveStatus.REJECTED;
  comment?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LeaveSummary {
  month: string;
  year: number;
  employeeId: string;
  employeeName: string;
  totalDays: number;
  byType: {
    [key in LeaveType]?: number;
  };
  byStatus: {
    [key in LeaveStatus]?: number;
  };
}

