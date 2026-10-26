import express from 'express';
import Member from '../models/Member.js';
import { getGroupId, protect, requireLeader } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const members = await Member.find({ organizationId: getGroupId(req.user) }).limit(100);
  res.json(members);
});

router.post('/', protect, requireLeader, async (req, res) => {
  const member = await Member.create({ ...req.body, organizationId: getGroupId(req.user) });
  res.status(201).json(member);
});

export default router;
