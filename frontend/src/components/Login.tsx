import { useState, useEffect } from 'react';
import { User } from '../types';
import { authService } from '../services/api';

interface LoginProps {
  onLogin: (user: User) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await authService.getUsers();
      setUsers(data);
      setError('');
    } catch (err) {
      setError('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = async (email: string) => {
    try {
      const user = await authService.login(email);
      onLogin(user);
    } catch (err) {
      setError('Login failed');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="login-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>🏢 Leave Management System</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <p style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
          Select a user to login
        </p>
        <div className="user-list">
          {users.map((user) => (
            <div
              key={user.id}
              className="user-card"
              onClick={() => handleUserSelect(user.email)}
            >
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <span className="role-badge">{user.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

