import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import User from '../models/User.js';
import MemberInvitation from '../models/MemberInvitation.js';
import GroupData from '../models/GroupData.js';
import { protect, requireLeader } from '../middleware/authMiddleware.js';
import { getJwtSecret } from '../utils/jwtSecret.js';

const router = express.Router();

const isLeaderRole = (role) => ['leader', 'admin', 'manager'].includes(role);
const tokenFor = (user) => jwt.sign({
  id: user._id,
  role: user.role,
  groupId: user.role === 'member' ? user.groupId : user._id
}, getJwtSecret(), { expiresIn: '7d' });
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  groupId: user.role === 'member' ? user.groupId : user._id
});

router.post('/register', async (req, res) => {
  const { name, email, password, organization } = req.body;
  try {
    if (!name?.trim() || !email?.trim() || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Name, email, and a password of at least 6 characters are required' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'leader',
      organization: organization?.trim() || 'SakhiSetu Network'
    });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password, loginAs } = req.body;
  try {
    if (!['leader', 'member'].includes(loginAs)) {
      return res.status(400).json({ message: 'Choose leader or member sign in' });
    }
    const user = await User.findOne({ email: email?.trim().toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const isValid = await user.comparePassword(password);
    if (!isValid) return res.status(401).json({ message: 'Invalid credentials' });
    if ((loginAs === 'member' && user.role !== 'member') || (loginAs === 'leader' && !isLeaderRole(user.role))) {
      return res.status(403).json({ message: `This account is not registered for ${loginAs} sign in` });
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/invitations', protect, requireLeader, async (req, res, next) => {
  try {
    const token = crypto.randomBytes(32).toString('base64url');
    await MemberInvitation.create({
      tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
      groupId: req.user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });
    res.status(201).json({ invitationPath: `/join/${token}`, expiresInDays: 7 });
  } catch (error) {
    next(error);
  }
});

router.post('/accept-invitation', async (req, res, next) => {
  const { token, name, email, phone, village, password } = req.body;
  if (!token || !name?.trim() || !email?.trim() || !phone?.trim() || !village?.trim() || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'A valid invitation, name, email, phone, village, and a password of at least 6 characters are required' });
  }

  let invitation;
  let createdUser;
  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    invitation = await MemberInvitation.findOneAndUpdate(
      { tokenHash, expiresAt: { $gt: new Date() }, usedAt: null },
      { $set: { usedAt: new Date() } },
      { new: true }
    );
    if (!invitation) return res.status(400).json({ message: 'This invitation is invalid, expired, or already used' });

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      await MemberInvitation.updateOne({ _id: invitation._id }, { $set: { usedAt: null } });
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'member',
      groupId: invitation.groupId,
      phone: phone.trim()
    });
    createdUser = user;
    await GroupData.findOneAndUpdate(
      { groupId: invitation.groupId },
      { $push: { members: { $each: [{
        id: Date.now(),
        name: user.name,
        email: user.email,
        phone: phone.trim(),
        village: village.trim(),
        savings: 0,
        loan: 'New',
        attendance: '0%',
        status: 'Active'
      }], $position: 0 } } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) {
    if (createdUser) await User.deleteOne({ _id: createdUser._id });
    if (invitation) await MemberInvitation.updateOne({ _id: invitation._id }, { $set: { usedAt: null } });
    next(error);
  }
});

export default router;
