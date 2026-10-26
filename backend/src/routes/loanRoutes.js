import express from 'express';
import Loan from '../models/Loan.js';
import { getGroupId, protect, requireLeader } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const loans = await Loan.find({ organizationId: getGroupId(req.user) }).sort({ createdAt: -1 }).limit(100);
  res.json(loans);
});

router.post('/', protect, requireLeader, async (req, res) => {
  const loan = await Loan.create({ ...req.body, organizationId: getGroupId(req.user) });
  res.status(201).json(loan);
});

export default router;
