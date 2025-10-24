import { Router, Request, Response } from 'express';
import { LeaveService } from '../services/leaveService';
import { ApiResponse, LeaveApplicationDto, LeaveApprovalDto, LeaveStatus } from '../types';
import { ValidationError } from '../utils/validation';

const router = Router();

/**
 * POST /leave/apply
 * Employee applies for leave
 */
router.post('/apply', (req: Request, res: Response) => {
  try {
    const dto: LeaveApplicationDto = req.body;
    const leaveRequest = LeaveService.applyLeave(dto);

    const response: ApiResponse = {
      success: true,
      data: leaveRequest,
      message: 'Leave request submitted successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof ValidationError) {
      const response: ApiResponse = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        error: 'An unexpected error occurred'
      };
      res.status(500).json(response);
    }
  }
});

/**
 * GET /leave/pending
 * Manager views pending leave requests
 */
router.get('/pending', (req: Request, res: Response) => {
  try {
    const managerId = req.query.managerId as string;

    if (!managerId) {
      const response: ApiResponse = {
        success: false,
        error: 'Manager ID is required'
      };
      return res.status(400).json(response);
    }

    const pendingRequests = LeaveService.getPendingRequests(managerId);

    const response: ApiResponse = {
      success: true,
      data: pendingRequests,
      message: `Found ${pendingRequests.length} pending request(s)`
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof ValidationError) {
      const response: ApiResponse = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        error: 'An unexpected error occurred'
      };
      res.status(500).json(response);
    }
  }
});

/**
 * POST /leave/approve/:id
 * Manager approves or rejects a leave request
 */
router.post('/approve/:id', (req: Request, res: Response) => {
  try {
    const requestId = req.params.id;
    const dto: LeaveApprovalDto = req.body;

    const updatedRequest = LeaveService.approveLeave(requestId, dto);

    const response: ApiResponse = {
      success: true,
      data: updatedRequest,
      message: `Leave request ${dto.status.toLowerCase()} successfully`
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof ValidationError) {
      const response: ApiResponse = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        error: 'An unexpected error occurred'
      };
      res.status(500).json(response);
    }
  }
});

/**
 * GET /leave/summary
 * Get monthly leave summary for an employee
 */
router.get('/summary', (req: Request, res: Response) => {
  try {
    const employeeId = req.query.employeeId as string;
    const month = parseInt(req.query.month as string);
    const year = parseInt(req.query.year as string);

    if (!employeeId) {
      const response: ApiResponse = {
        success: false,
        error: 'Employee ID is required'
      };
      return res.status(400).json(response);
    }

    if (!month || month < 1 || month > 12) {
      const response: ApiResponse = {
        success: false,
        error: 'Valid month (1-12) is required'
      };
      return res.status(400).json(response);
    }

    if (!year || year < 2000 || year > 2100) {
      const response: ApiResponse = {
        success: false,
        error: 'Valid year is required'
      };
      return res.status(400).json(response);
    }

    const summary = LeaveService.getMonthlySummary(employeeId, month, year);

    const response: ApiResponse = {
      success: true,
      data: summary,
      message: 'Leave summary retrieved successfully'
    };

    res.status(200).json(response);
  } catch (error) {
    if (error instanceof ValidationError) {
      const response: ApiResponse = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        error: 'An unexpected error occurred'
      };
      res.status(500).json(response);
    }
  }
});

/**
 * GET /leave/balance/:employeeId
 * Get leave balance for an employee
 */
router.get('/balance/:employeeId', (req: Request, res: Response) => {
  try {
    const employeeId = req.params.employeeId;
    const balance = LeaveService.getLeaveBalance(employeeId);

    const response: ApiResponse = {
      success: true,
      data: balance,
      message: 'Leave balance retrieved successfully'
    };

    res.status(200).json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: 'An unexpected error occurred'
    };
    res.status(500).json(response);
  }
});

/**
 * GET /leave/employee/:employeeId
 * Get all leave requests for an employee
 */
router.get('/employee/:employeeId', (req: Request, res: Response) => {
  try {
    const employeeId = req.params.employeeId;
    const leaves = LeaveService.getEmployeeLeaves(employeeId);

    const response: ApiResponse = {
      success: true,
      data: leaves,
      message: 'Leave requests retrieved successfully'
    };

    res.status(200).json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      error: 'An unexpected error occurred'
    };
    res.status(500).json(response);
  }
});

export default router;

