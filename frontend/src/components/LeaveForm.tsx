import { useState, useEffect } from 'react';
import { LeaveType, LeaveBalance } from '../types';
import { leaveService } from '../services/api';

interface LeaveFormProps {
  employeeId: string;
  onSuccess: () => void;
}

export default function LeaveForm({ employeeId, onSuccess }: LeaveFormProps) {
  const [formData, setFormData] = useState({
    leaveType: LeaveType.ANNUAL,
    startDate: '',
    endDate: '',
    reason: '',
  });

  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    fetchBalance();
  }, [employeeId]);

  const fetchBalance = async () => {
    try {
      const data = await leaveService.getLeaveBalance(employeeId);
      setBalance(data);
    } catch (err) {
      console.error('Failed to fetch balance:', err);
    }
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const validateForm = (): boolean => {
    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason.trim()) {
      setError('All fields are required');
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);

    if (start < today) {
      setError('Start date cannot be in the past');
      return false;
    }

    if (end < start) {
      setError('End date must be after or equal to start date');
      return false;
    }

    if (formData.reason.trim().length < 10) {
      setError('Reason must be at least 10 characters long');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await leaveService.applyLeave({
        employeeId,
        ...formData,
      });

      setSuccess('Leave request submitted successfully!');
      setFormData({
        leaveType: LeaveType.ANNUAL,
        startDate: '',
        endDate: '',
        reason: '',
      });
      
      // Refresh balance
      fetchBalance();
      
      // Notify parent component
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Apply for Leave</h2>

      {balance && (
        <div className="balance-grid">
          <div className="balance-item">
            <h3>Annual Leave</h3>
            <p>{balance.annual} days</p>
          </div>
          <div className="balance-item">
            <h3>Sick Leave</h3>
            <p>{balance.sick} days</p>
          </div>
          <div className="balance-item">
            <h3>Casual Leave</h3>
            <p>{balance.casual} days</p>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="leaveType">Leave Type *</label>
          <select
            id="leaveType"
            name="leaveType"
            className="form-control"
            value={formData.leaveType}
            onChange={handleChange}
            disabled={loading}
          >
            <option value={LeaveType.ANNUAL}>Annual Leave</option>
            <option value={LeaveType.SICK}>Sick Leave</option>
            <option value={LeaveType.CASUAL}>Casual Leave</option>
            <option value={LeaveType.UNPAID}>Unpaid Leave</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="startDate">Start Date *</label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            className="form-control"
            value={formData.startDate}
            onChange={handleChange}
            min={getTodayDate()}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="endDate">End Date *</label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            className="form-control"
            value={formData.endDate}
            onChange={handleChange}
            min={formData.startDate || getTodayDate()}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="reason">Reason *</label>
          <textarea
            id="reason"
            name="reason"
            className="form-control"
            value={formData.reason}
            onChange={handleChange}
            rows={4}
            placeholder="Please provide a reason for your leave request (minimum 10 characters)"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Submitting...' : 'Submit Leave Request'}
        </button>
      </form>
    </div>
  );
}

