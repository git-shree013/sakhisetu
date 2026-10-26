import express from 'express';
import { randomUUID } from 'node:crypto';
import GroupData from '../models/GroupData.js';
import { getGroupId, protect, requireLeader } from '../middleware/authMiddleware.js';

const router = express.Router();
const dataKinds = ['members', 'savings', 'loans', 'meetings', 'payments'];

function validateRecord(kind, record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return 'A valid record is required';
  if (kind === 'members' && (![record.name, record.phone, record.village].every((value) => typeof value === 'string' && value.trim()))) {
    return 'Member name, phone, and village are required';
  }
  if (['savings', 'payments'].includes(kind) && (typeof record.member !== 'string' || !record.member.trim() || !Number.isFinite(Number(record.amount)) || Number(record.amount) <= 0)) {
    return 'Member name and a positive amount are required';
  }
  if (kind === 'loans' && (typeof record.member !== 'string' || !record.member.trim() || !Number.isFinite(Number(record.amount)) || Number(record.amount) <= 0)) {
    return 'Member name and a positive amount are required';
  }
  if (kind === 'meetings') {
    const scheduledFor = new Date(record.scheduledFor);
    if (typeof record.title !== 'string' || !record.title.trim()) return 'Meeting title is required';
    if (!record.scheduledFor || Number.isNaN(scheduledFor.getTime())) return 'A valid meeting date and time are required';
    if (scheduledFor.getTime() <= Date.now()) return 'Meeting date and time must be in the future';
  }
  return null;
}

router.get('/', protect, async (req, res, next) => {
  try {
    const group = await GroupData.findOne({ groupId: getGroupId(req.user) }).lean();
    res.json(group ? {
      members: group.members,
      savings: group.savings,
      loans: group.loans,
      meetings: group.meetings,
      payments: group.payments
    } : { members: [], savings: [], loans: [], meetings: [], payments: [] });
  } catch (error) {
    next(error);
  }
});

router.post('/:kind', protect, requireLeader, async (req, res, next) => {
  try {
    const { kind } = req.params;
    if (!dataKinds.includes(kind)) return res.status(404).json({ message: 'Unknown record type' });
    const validationError = validateRecord(kind, req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const record = { ...req.body, id: randomUUID() };
    const groupId = getGroupId(req.user);
    const update = { $push: { [kind]: { $each: [record], $position: 0 } } };
    const filter = { groupId };
    if (['savings', 'payments', 'loans'].includes(kind)) {
      filter['members.name'] = record.member;
      if (kind === 'savings') update.$inc = { 'members.$.savings': Number(record.amount) };
      const memberExists = await GroupData.exists(filter);
      if (!memberExists) return res.status(404).json({ message: 'Member not found in this group' });
    }
    const group = await GroupData.findOneAndUpdate(
      filter,
      update,
      { new: true, upsert: kind === 'members' || kind === 'meetings', setDefaultsOnInsert: true }
    ).lean();
    if (!group) return res.status(404).json({ message: 'Group data not found' });
    res.status(201).json({ record, data: {
      members: group.members,
      savings: group.savings,
      loans: group.loans,
      meetings: group.meetings,
      payments: group.payments
    } });
  } catch (error) {
    next(error);
  }
});

router.patch('/loans/:id/approve', protect, requireLeader, async (req, res, next) => {
  try {
    const group = await GroupData.findOneAndUpdate(
      { groupId: getGroupId(req.user), 'loans.id': req.params.id },
      { $set: { 'loans.$.status': 'Approved' } },
      { new: true }
    ).lean();
    if (!group) return res.status(404).json({ message: 'Loan not found' });
    res.json({ data: {
      members: group.members,
      savings: group.savings,
      loans: group.loans,
      meetings: group.meetings,
      payments: group.payments
    } });
  } catch (error) {
    next(error);
  }
});

export default router;
