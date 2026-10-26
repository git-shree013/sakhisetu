import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret.js';

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const requireLeader = (req, res, next) => {
  if (!['leader', 'admin', 'manager'].includes(req.user?.role)) {
    return res.status(403).json({ message: 'Leader access is required to make changes' });
  }
  next();
};

export const getGroupId = (user) => user.role === 'member'
  ? user.groupId || '000000000000000000000000'
  : user.id;
