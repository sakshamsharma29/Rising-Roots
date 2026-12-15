import express from 'express';
import { renewMemberSubscription, getExpiringMembers } from '../controllers/subscriptionController.js';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken, requireAdmin);

router.get('/expiring', getExpiringMembers);
router.post('/renew/:id', renewMemberSubscription);

export default router;
