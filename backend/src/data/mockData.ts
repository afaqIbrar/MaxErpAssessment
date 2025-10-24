import { User, UserRole, LeaveBalance, LeaveRequest, LeaveStatus, LeaveType } from '../types';

export const users: User[] = [
  {
    id: 'emp1',
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: UserRole.EMPLOYEE,
    managerId: 'mgr1'
  },
  {
    id: 'emp2',
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    role: UserRole.EMPLOYEE,
    managerId: 'mgr1'
  },
  {
    id: 'emp3',
    name: 'Bob Johnson',
    email: 'bob.johnson@company.com',
    role: UserRole.EMPLOYEE,
    managerId: 'mgr2'
  },
  {
    id: 'mgr1',
    name: 'Alice Manager',
    email: 'alice.manager@company.com',
    role: UserRole.MANAGER
  },
  {
    id: 'mgr2',
    name: 'Charlie Boss',
    email: 'charlie.boss@company.com',
    role: UserRole.MANAGER
  }
];

export const leaveBalances: LeaveBalance[] = [
  {
    userId: 'emp1',
    annual: 15,
    sick: 10,
    casual: 5
  },
  {
    userId: 'emp2',
    annual: 20,
    sick: 12,
    casual: 7
  },
  {
    userId: 'emp3',
    annual: 18,
    sick: 10,
    casual: 6
  }
];

export const leaveRequests: LeaveRequest[] = [
  {
    id: 'req1',
    employeeId: 'emp1',
    employeeName: 'John Doe',
    leaveType: LeaveType.ANNUAL,
    startDate: '2025-11-01',
    endDate: '2025-11-05',
    reason: 'Family vacation',
    status: LeaveStatus.PENDING,
    appliedAt: '2025-10-20T10:30:00Z'
  },
  {
    id: 'req2',
    employeeId: 'emp2',
    employeeName: 'Jane Smith',
    leaveType: LeaveType.SICK,
    startDate: '2025-10-15',
    endDate: '2025-10-17',
    reason: 'Medical appointment',
    status: LeaveStatus.APPROVED,
    appliedAt: '2025-10-10T09:15:00Z',
    reviewedBy: 'mgr1',
    reviewedAt: '2025-10-10T14:20:00Z',
    reviewComment: 'Approved. Get well soon.'
  }
];

