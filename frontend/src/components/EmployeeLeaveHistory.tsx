import { useState, useEffect } from 'react';
import { LeaveRequest } from '../types';
import { leaveService } from '../services/api';

interface EmployeeLeaveHistoryProps {
  employeeId: string;
}

export default function EmployeeLeaveHistory({ employeeId }: EmployeeLeaveHistoryProps) {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchLeaves();
  }, [employeeId]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getEmployeeLeaves(employeeId);
      setLeaves(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to fetch leave history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'APPROVED':
        return 'status-approved';
      case 'REJECTED':
        return 'status-rejected';
      case 'PENDING':
        return 'status-pending';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>My Leave History</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {leaves.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '3rem' }}>📄</span>
          <p>No leave requests found</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Applied On</th>
                <th>Review Comment</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.id}>
                  <td>
                    <span className="status-badge" style={{ 
                      backgroundColor: '#e0e7ff',
                      color: '#3730a3'
                    }}>
                      {leave.leaveType}
                    </span>
                  </td>
                  <td>{formatDate(leave.startDate)}</td>
                  <td>{formatDate(leave.endDate)}</td>
                  <td>{leave.reason}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(leave.status)}`}>
                      {leave.status}
                    </span>
                  </td>
                  <td>{formatDate(leave.appliedAt)}</td>
                  <td>{leave.reviewComment || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

