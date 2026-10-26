import express from 'express';
import Meeting from '../models/Meeting.js';
import { getGroupId, protect, requireLeader } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const meetings = await Meeting.find({ organizationId: getGroupId(req.user) }).sort({ scheduledFor: 1 }).limit(100);
  res.json(meetings);
});

router.post('/', protect, requireLeader, async (req, res) => {
  const meeting = await Meeting.create({ ...req.body, organizationId: getGroupId(req.user) });
  res.status(201).json(meeting);
});

export default router;
