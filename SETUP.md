# Quick Setup Guide

##  Fast Start (5 minutes)

### Step 1: Install Dependencies

From the root directory:
```bash
npm run install:all
```

Or manually:
```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
 Server is running on http://localhost:3001
 API Base URL: http://localhost:3001/api
```

### Step 3: Start Frontend

In a new terminal:
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

### Step 4: Open Browser

Navigate to: **http://localhost:3000**

---

##  Test Users

### Login as Employee (John Doe)
- Email: `john.doe@company.com`
- You can:
  - Apply for leave
  - View leave balance
  - See leave history

### Login as Manager (Alice Manager)
- Email: `alice.manager@company.com`
- You can:
  - View pending requests from your team
  - Approve or reject leave requests

---

##  Test the Application

### As Employee:
1. Login with `john.doe@company.com`
2. Fill the leave form:
   - Select Leave Type: Annual Leave
   - Start Date: Tomorrow
   - End Date: 3 days from tomorrow
   - Reason: "Family vacation" (min 10 chars)
3. Click "Submit Leave Request"
4. See your request in "My Leave History"

### As Manager:
1. Logout (click Logout button)
2. Login with `alice.manager@company.com`
3. You should see John's pending request
4. Click "Approve" or "Reject"

---

##  Run Tests

### Backend Tests:
```bash
cd backend
npm test
```

Expected: 35+ tests pass with 90%+ coverage

### Frontend Tests:
```bash
cd frontend
npm test
```

Expected: All form validation tests pass

---

##  Common Issues

### 1. Port Already in Use

**Backend (Port 3001):**
```bash
# macOS/Linux
lsof -ti:3001 | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Frontend (Port 3000):**
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### 2. Module Not Found

```bash
# Clean install
cd backend && rm -rf node_modules package-lock.json && npm install
cd frontend && rm -rf node_modules package-lock.json && npm install
```

### 3. TypeScript Errors

Make sure you have TypeScript installed:
```bash
npm install -g typescript
```

---

##  API Testing (Optional)

You can test the API directly using curl or Postman:

### Apply for Leave:
```bash
curl -X POST http://localhost:3001/api/leave/apply \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "emp1",
    "leaveType": "ANNUAL",
    "startDate": "2025-11-01",
    "endDate": "2025-11-05",
    "reason": "Family vacation"
  }'
```

### Get Pending Requests:
```bash
curl "http://localhost:3001/api/leave/pending?managerId=mgr1"
```

---

##  Notes

- Backend runs on: `http://localhost:3001`
- Frontend runs on: `http://localhost:3000`
- Data is stored in memory (resets on restart)
- Mock users are pre-configured (see README.md)

---

##  Features to Test

-  Form validation (try past dates, empty fields)
-  Leave balance display
-  Overlapping leave detection
-  Manager approval/rejection
-  Real-time error feedback
-  Leave history tracking
-  Responsive design (try mobile view)

---

For detailed documentation, see **README.md**

