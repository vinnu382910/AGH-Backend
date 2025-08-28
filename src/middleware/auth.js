import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import { ROLES } from '../constants.js';

export const auth = async (req, res, next) => {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return next(new ApiError(401, 'Unauthorized'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) return next(new ApiError(401, 'Unauthorized'));
    req.user = user;
    next();
  } catch {
    next(new ApiError(401, 'Unauthorized'));
  }
};

export const requireManager = (req, res, next) => {
  if (req.user?.role !== ROLES.MANAGER) return next(new ApiError(403, 'Forbidden'));
  next();
};
