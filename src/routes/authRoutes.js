import { Router } from 'express';
import { register, login } from '../controllers/authController.js';
import { loginRules, registerRules } from '../validations/authValidation.js';
import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

const router = Router();

// Simple middleware to return validation errors consistently (optional)
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, 'Invalid input');
  next();
};

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);

export default router;
