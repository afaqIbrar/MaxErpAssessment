import { useState } from 'react';
import Login from './components/Login';
import LeaveForm from './components/LeaveForm';
import ManagerDashboard from './components/ManagerDashboard';
import EmployeeLeaveHistory from './components/EmployeeLeaveHistory';
import { User, UserRole } from './types';
import './styles/App.css';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleLeaveSuccess = () => {
    // Refresh components by incrementing key
    setRefreshKey(prev => prev + 1);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🏢 Leave Management System</h1>
        <div className="user-info">
          <span className="user-badge">
            {currentUser.name} ({currentUser.role})
          </span>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        {currentUser.role === UserRole.EMPLOYEE ? (
          <>
            <LeaveForm 
              key={`form-${refreshKey}`}
              employeeId={currentUser.id} 
              onSuccess={handleLeaveSuccess}
            />
            <EmployeeLeaveHistory 
              key={`history-${refreshKey}`}
              employeeId={currentUser.id}
            />
          </>
        ) : (
          <ManagerDashboard 
            key={`dashboard-${refreshKey}`}
            managerId={currentUser.id}
          />
        )}
      </main>
    </div>
  );
}

export default App;

