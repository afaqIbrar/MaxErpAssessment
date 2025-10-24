import { Router, Request, Response } from 'express';
import { users } from '../data/mockData';
import { ApiResponse } from '../types';

const router = Router();

/**
 * POST /auth/login
 * Mock login endpoint
 */
router.post('/login', (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      const response: ApiResponse = {
        success: false,
        error: 'Email is required'
      };
      return res.status(400).json(response);
    }

    const user = users.find(u => u.email === email);

    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: 'User not found'
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: user,
      message: 'Login successful'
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
 * GET /auth/users
 * Get all users (for testing purposes)
 */
router.get('/users', (req: Request, res: Response) => {
  const response: ApiResponse = {
    success: true,
    data: users,
    message: 'Users retrieved successfully'
  };
  res.status(200).json(response);
});

export default router;

