import express from 'express';
import {
  getMembers,
  addMember,
  updateMember,
  deleteMember,
  toggleMemberStatus,
  updateMemberKycStatus,
  getStats,
  getActivities,
  broadcastAnnouncement,
  getBroadcasts,
  deleteBroadcast,
} from '../controllers/membersController.js';
import { getPlans } from '../controllers/plansController.js';
import { getAnalytics } from '../controllers/analyticsController.js';
import {
  getHistoricalTrades,
  getHistoryStats,
  addHistoricalTrade,
  deleteHistoricalTrade,
} from '../controllers/historyController.js';
import {
  getDeltaTickersHandler,
  getDeltaOptionsHandler,
} from '../controllers/deltaController.js';
import {
  submitQuery,
  getAllQueries,
  updateQueryStatus,
  replyToQuery,
  deleteQuery,
} from '../controllers/queryController.js';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Members endpoints (authenticated; mutations and full directory restricted to admin)
router.get('/members/stats', authenticateToken, requireAdmin, getStats);
router.get('/members', authenticateToken, getMembers);
router.post('/members', authenticateToken, requireAdmin, addMember);
router.put('/members/:id', authenticateToken, requireAdmin, updateMember);
router.delete('/members/:id', authenticateToken, requireAdmin, deleteMember);
router.patch('/members/:id/toggle', authenticateToken, requireAdmin, toggleMemberStatus);
router.patch('/members/:id/kyc', authenticateToken, requireAdmin, updateMemberKycStatus);

// Broadcast & Stats
router.post('/broadcast', authenticateToken, requireAdmin, broadcastAnnouncement);
router.get('/broadcasts', authenticateToken, getBroadcasts);
router.delete('/broadcasts/:id', authenticateToken, requireAdmin, deleteBroadcast);
router.get('/stats', getStats);
router.get('/activities', getActivities);

// Plans & Analytics endpoints
router.get('/plans', getPlans);
router.get('/analytics', getAnalytics);

// Historical Trades & Track Record
router.get('/history/trades', getHistoricalTrades);
router.get('/history/stats', getHistoryStats);
router.post('/history/trades', authenticateToken, requireAdmin, addHistoricalTrade);
router.delete('/history/trades/:id', authenticateToken, requireAdmin, deleteHistoricalTrade);

// Delta Exchange Public APIs (Institutional Options & Tickers)
router.get('/delta/tickers', getDeltaTickersHandler);
router.get('/delta/options', getDeltaOptionsHandler);

// User Queries & Contact Messages
router.post('/queries', submitQuery);
router.get('/queries', authenticateToken, requireAdmin, getAllQueries);
router.patch('/queries/:id', authenticateToken, requireAdmin, updateQueryStatus);
router.post('/queries/:id/reply', authenticateToken, requireAdmin, replyToQuery);
router.delete('/queries/:id', authenticateToken, requireAdmin, deleteQuery);

export default router;
