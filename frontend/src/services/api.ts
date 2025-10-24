import axios from 'axios';
import { ApiResponse, LeaveRequest, User, LeaveBalance, LeaveStatus } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  async login(email: string): Promise<User> {
    const response = await api.post<ApiResponse<User>>('/auth/login', { email });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Login failed');
  },

  async getUsers(): Promise<User[]> {
    const response = await api.get<ApiResponse<User[]>>('/auth/users');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch users');
  },
};

export const leaveService = {
  async applyLeave(data: {
    employeeId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
  }): Promise<LeaveRequest> {
    const response = await api.post<ApiResponse<LeaveRequest>>('/leave/apply', data);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to apply leave');
  },

  async getPendingRequests(managerId: string): Promise<LeaveRequest[]> {
    const response = await api.get<ApiResponse<LeaveRequest[]>>('/leave/pending', {
      params: { managerId },
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch pending requests');
  },

  async approveLeave(
    requestId: string,
    managerId: string,
    status: LeaveStatus,
    comment?: string
  ): Promise<LeaveRequest> {
    const response = await api.post<ApiResponse<LeaveRequest>>(
      `/leave/approve/${requestId}`,
      { managerId, status, comment }
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to approve/reject leave');
  },

  async getLeaveBalance(employeeId: string): Promise<LeaveBalance> {
    const response = await api.get<ApiResponse<LeaveBalance>>(
      `/leave/balance/${employeeId}`
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch leave balance');
  },

  async getEmployeeLeaves(employeeId: string): Promise<LeaveRequest[]> {
    const response = await api.get<ApiResponse<LeaveRequest[]>>(
      `/leave/employee/${employeeId}`
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch employee leaves');
  },
};

