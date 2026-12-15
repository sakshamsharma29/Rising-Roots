import express from 'express';
import {
  submitJoinRequest,
  getPendingJoinRequests,
  approveJoinRequest,
  rejectJoinRequest,
} from '../controllers/joinRequestController.js';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/submit', submitJoinRequest);
router.get('/pending', authenticateToken, requireAdmin, getPendingJoinRequests);
router.post('/approve/:id', authenticateToken, requireAdmin, approveJoinRequest);
router.post('/reject/:id', authenticateToken, requireAdmin, rejectJoinRequest);

export default router;
