import { body, param, query } from 'express-validator';
import { ALLOWED_STATUSES } from '../constants.js';

export const createTaskRules = [
  body('title').trim().notEmpty(),
  body('description').optional().isString(),
  body('deadline').isISO8601().toDate(),
  body('assignedUserId').isMongoId()
];

export const updateTaskRules = [
  param('id').isMongoId(),
  body('title').optional().trim().notEmpty(),
  body('description').optional().isString(),
  body('deadline').optional().isISO8601().toDate(),
  body('assignedUserId').optional().isMongoId(),
  body('status').optional().isIn(ALLOWED_STATUSES)
];

export const statusUpdateRules = [
  param('id').isMongoId(),
  body('status').isIn(ALLOWED_STATUSES)
];

export const listQueryRules = [
  query('status').optional().isIn(ALLOWED_STATUSES),
  query('assignedUserId').optional().isMongoId(),
  query('dueBefore').optional().isISO8601(),
  query('dueAfter').optional().isISO8601()
];
