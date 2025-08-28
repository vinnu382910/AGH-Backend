import { body } from 'express-validator';

export const registerRules = [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['manager', 'intern'])
];

export const loginRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
];
