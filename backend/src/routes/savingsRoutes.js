import express from 'express';
import Savings from '../models/Savings.js';
import { getGroupId, protect, requireLeader } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const records = await Savings.find({ organizationId: getGroupId(req.user) }).sort({ createdAt: -1 }).limit(100);
  res.json(records);
});

router.post('/', protect, requireLeader, async (req, res) => {
  const record = await Savings.create({ ...req.body, organizationId: getGroupId(req.user) });
  res.status(201).json(record);
});

export default router;
