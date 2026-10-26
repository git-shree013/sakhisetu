import express from 'express';
import GroupData from '../models/GroupData.js';
import { getGroupId, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/summary', protect, async (req, res, next) => {
  try {
    const group = await GroupData.findOne({ groupId: getGroupId(req.user) }).lean();
    const data = group || { members: [], savings: [], loans: [] };
    const approvedLoans = data.loans.filter((loan) => loan.status === 'Approved');
    res.json({
      members: data.members.length,
      savings: data.members.reduce((sum, member) => sum + (Number(member.savings) || 0), 0),
      activeLoans: approvedLoans.length,
      recoveryRate: data.loans.length ? Math.round((approvedLoans.length / data.loans.length) * 1000) / 10 : 0,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

export default router;
