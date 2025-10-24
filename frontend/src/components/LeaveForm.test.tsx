import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeaveForm from './LeaveForm';
import { leaveService } from '../services/api';

// Mock the API service
vi.mock('../services/api', () => ({
  leaveService: {
    getLeaveBalance: vi.fn(),
    applyLeave: vi.fn(),
  },
}));

describe('LeaveForm Component', () => {
  const mockEmployeeId = 'emp1';
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock getLeaveBalance to return test data
    (leaveService.getLeaveBalance as any).mockResolvedValue({
      userId: mockEmployeeId,
      annual: 15,
      sick: 10,
      casual: 5,
    });
  });

  it('should render the leave form with all required fields', async () => {
    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/Leave Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Start Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Reason/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Leave Request/i })).toBeInTheDocument();
  });

  it('should display leave balance', async () => {
    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Annual Leave')).toBeInTheDocument();
    });

    expect(screen.getByText('15 days')).toBeInTheDocument();
    expect(screen.getByText('Sick Leave')).toBeInTheDocument();
    expect(screen.getByText('10 days')).toBeInTheDocument();
    expect(screen.getByText('Casual Leave')).toBeInTheDocument();
    expect(screen.getByText('5 days')).toBeInTheDocument();
  });

  it('should show error when submitting empty form', async () => {
    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /Submit Leave Request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/All fields are required/i)).toBeInTheDocument();
    });

    expect(leaveService.applyLeave).not.toHaveBeenCalled();
  });

  it('should show error when reason is too short', async () => {
    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    const getTomorrowDate = () => {
      const date = new Date();
      date.setDate(date.getDate() + 1);
      return date.toISOString().split('T')[0];
    };

    const startDateInput = screen.getByLabelText(/Start Date/i);
    const endDateInput = screen.getByLabelText(/End Date/i);
    const reasonInput = screen.getByLabelText(/Reason/i);

    fireEvent.change(startDateInput, { target: { value: getTomorrowDate() } });
    fireEvent.change(endDateInput, { target: { value: getTomorrowDate() } });
    fireEvent.change(reasonInput, { target: { value: 'Short' } });

    const submitButton = screen.getByRole('button', { name: /Submit Leave Request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Reason must be at least 10 characters long/i)).toBeInTheDocument();
    });

    expect(leaveService.applyLeave).not.toHaveBeenCalled();
  });

  it('should show error when start date is after end date', async () => {
    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    const getFutureDate = (daysFromNow: number) => {
      const date = new Date();
      date.setDate(date.getDate() + daysFromNow);
      return date.toISOString().split('T')[0];
    };

    const startDateInput = screen.getByLabelText(/Start Date/i);
    const endDateInput = screen.getByLabelText(/End Date/i);
    const reasonInput = screen.getByLabelText(/Reason/i);

    fireEvent.change(startDateInput, { target: { value: getFutureDate(5) } });
    fireEvent.change(endDateInput, { target: { value: getFutureDate(2) } });
    fireEvent.change(reasonInput, { target: { value: 'Valid reason for leave request' } });

    const submitButton = screen.getByRole('button', { name: /Submit Leave Request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/End date must be after or equal to start date/i)).toBeInTheDocument();
    });

    expect(leaveService.applyLeave).not.toHaveBeenCalled();
  });

  it('should successfully submit leave request with valid data', async () => {
    const mockLeaveRequest = {
      id: 'req123',
      employeeId: mockEmployeeId,
      employeeName: 'John Doe',
      leaveType: 'ANNUAL',
      startDate: '2025-11-01',
      endDate: '2025-11-05',
      reason: 'Valid reason for leave request',
      status: 'PENDING',
      appliedAt: new Date().toISOString(),
    };

    (leaveService.applyLeave as any).mockResolvedValue(mockLeaveRequest);

    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    const getFutureDate = (daysFromNow: number) => {
      const date = new Date();
      date.setDate(date.getDate() + daysFromNow);
      return date.toISOString().split('T')[0];
    };

    const startDateInput = screen.getByLabelText(/Start Date/i);
    const endDateInput = screen.getByLabelText(/End Date/i);
    const reasonInput = screen.getByLabelText(/Reason/i);

    fireEvent.change(startDateInput, { target: { value: getFutureDate(10) } });
    fireEvent.change(endDateInput, { target: { value: getFutureDate(12) } });
    fireEvent.change(reasonInput, { target: { value: 'Valid reason for leave request' } });

    const submitButton = screen.getByRole('button', { name: /Submit Leave Request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Leave request submitted successfully/i)).toBeInTheDocument();
    });

    expect(leaveService.applyLeave).toHaveBeenCalledWith({
      employeeId: mockEmployeeId,
      leaveType: 'ANNUAL',
      startDate: getFutureDate(10),
      endDate: getFutureDate(12),
      reason: 'Valid reason for leave request',
    });
  });

  it('should handle API errors gracefully', async () => {
    (leaveService.applyLeave as any).mockRejectedValue(new Error('Network error'));

    render(<LeaveForm employeeId={mockEmployeeId} onSuccess={mockOnSuccess} />);

    await waitFor(() => {
      expect(screen.getByText('Apply for Leave')).toBeInTheDocument();
    });

    const getFutureDate = (daysFromNow: number) => {
      const date = new Date();
      date.setDate(date.getDate() + daysFromNow);
      return date.toISOString().split('T')[0];
    };

    const startDateInput = screen.getByLabelText(/Start Date/i);
    const endDateInput = screen.getByLabelText(/End Date/i);
    const reasonInput = screen.getByLabelText(/Reason/i);

    fireEvent.change(startDateInput, { target: { value: getFutureDate(10) } });
    fireEvent.change(endDateInput, { target: { value: getFutureDate(12) } });
    fireEvent.change(reasonInput, { target: { value: 'Valid reason for leave request' } });

    const submitButton = screen.getByRole('button', { name: /Submit Leave Request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Network error/i)).toBeInTheDocument();
    });
  });
});

