import { useState, useEffect } from 'react';
import { LeaveRequest, LeaveStatus } from '../types';
import { leaveService } from '../services/api';

interface ManagerDashboardProps {
  managerId: string;
}

export default function ManagerDashboard({ managerId }: ManagerDashboardProps) {
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<string>('');

  useEffect(() => {
    fetchPendingRequests();
  }, [managerId]);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getPendingRequests(managerId);
      setPendingRequests(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to fetch pending requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      setActionLoading(requestId);
      setError('');
      setSuccess('');

      await leaveService.approveLeave(requestId, managerId, LeaveStatus.APPROVED);
      
      setSuccess('Leave request approved successfully');
      setPendingRequests(pendingRequests.filter(req => req.id !== requestId));
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to approve leave request');
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async (requestId: string) => {
    const comment = prompt('Please provide a reason for rejection (optional):');
    
    try {
      setActionLoading(requestId);
      setError('');
      setSuccess('');

      await leaveService.approveLeave(
        requestId,
        managerId,
        LeaveStatus.REJECTED,
        comment || undefined
      );
      
      setSuccess('Leave request rejected');
      setPendingRequests(pendingRequests.filter(req => req.id !== requestId));
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to reject leave request');
    } finally {
      setActionLoading('');
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateDays = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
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
      <h2>Pending Leave Requests</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {pendingRequests.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '3rem' }}>📭</span>
          <p>No pending leave requests</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Applied On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.employeeName}</td>
                  <td>
                    <span className="status-badge" style={{ 
                      backgroundColor: '#e0e7ff',
                      color: '#3730a3'
                    }}>
                      {request.leaveType}
                    </span>
                  </td>
                  <td>{formatDate(request.startDate)}</td>
                  <td>{formatDate(request.endDate)}</td>
                  <td>{calculateDays(request.startDate, request.endDate)}</td>
                  <td>{request.reason}</td>
                  <td>{formatDate(request.appliedAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-success"
                        onClick={() => handleApprove(request.id)}
                        disabled={actionLoading === request.id}
                      >
                        {actionLoading === request.id ? '...' : 'Approve'}
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleReject(request.id)}
                        disabled={actionLoading === request.id}
                      >
                        {actionLoading === request.id ? '...' : 'Reject'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

