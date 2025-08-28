import { Router } from 'express';
import { auth, requireManager } from '../middleware/auth.js';
import {
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask,
  updateStatus
} from '../controllers/taskController.js';
import {
  createTaskRules,
  listQueryRules,
  updateTaskRules,
  statusUpdateRules
} from '../validations/taskValidation.js';
import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, 'Invalid input');
  next();
};

// Per assignment:
// - GET /tasks               -> list all (manager) / own (intern) + filters
// - GET /tasks/:id           -> get single (restricted visibility)
// - POST /tasks/create       -> manager
// - PUT /tasks/update/:id    -> manager (full update)
// - DELETE /tasks/delete/:id -> manager
// - PATCH /tasks/:id/status  -> assignee or manager (for Kanban DnD)

router.use(auth);

router.get('/tasks', listQueryRules, validate, listTasks);
router.get('/tasks/:id', getTask);

router.post('/tasks/create', requireManager, createTaskRules, validate, createTask);
router.put('/tasks/update/:id', requireManager, updateTaskRules, validate, updateTask);
router.delete('/tasks/delete/:id', requireManager, deleteTask);

router.patch('/tasks/:id/status', statusUpdateRules, validate, updateStatus);

export default router;
