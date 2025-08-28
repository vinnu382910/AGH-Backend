import { validationResult } from 'express-validator';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Task from '../models/Task.js';
import { ROLES } from '../constants.js';

export const createTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, 'Invalid input');

  const payload = {
    title: req.body.title,
    description: req.body.description || '',
    deadline: req.body.deadline,
    assignedUserId: req.body.assignedUserId,
    createdBy: req.user._id,
    history: [{ status: 'To Do', changedBy: req.user._id }]
  };

  const task = await Task.create(payload);
  res.status(201).json({ success: true, data: task });
});

export const listTasks = asyncHandler(async (req, res) => {
  // Managers: see all. Interns: see only assigned to them.
  const { status, assignedUserId, dueBefore, dueAfter } = req.query;

  const filter = {};
  if (req.user.role !== ROLES.MANAGER) {
    filter.assignedUserId = req.user._id;
  } else if (assignedUserId) {
    filter.assignedUserId = assignedUserId;
  }
  if (status) filter.status = status;
  if (dueBefore || dueAfter) {
    filter.deadline = {};
    if (dueBefore) filter.deadline.$lte = new Date(dueBefore);
    if (dueAfter) filter.deadline.$gte = new Date(dueAfter);
  }

  const tasks = await Task.find(filter)
    .populate('assignedUserId', 'name email role')
    .populate('createdBy', 'name email role')
    .sort({ deadline: 1, createdAt: -1 });

  res.json({ success: true, data: tasks });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedUserId', 'name email role')
    .populate('createdBy', 'name email role');
  if (!task) throw new ApiError(404, 'Task not found');

  if (req.user.role !== ROLES.MANAGER && String(task.assignedUserId._id) !== String(req.user._id)) {
    throw new ApiError(403, 'Forbidden');
  }

  res.json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  // Manager-only full update
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, 'Invalid input');

  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');

  // fields allowed for manager
  const fields = ['title', 'description', 'deadline', 'assignedUserId', 'status'];
  for (const f of fields) {
    if (req.body[f] !== undefined) task[f] = req.body[f];
  }

  // if status changed, append history
  if (req.body.status && req.body.status !== task.status) {
    task.history.push({ status: req.body.status, changedBy: req.user._id });
  }

  await task.save();
  const populated = await Task.findById(task._id)
    .populate('assignedUserId', 'name email role')
    .populate('createdBy', 'name email role');

  res.json({ success: true, data: populated });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted' });
});

export const updateStatus = asyncHandler(async (req, res) => {
  // Assignee or Manager can change status (for Kanban drag/drop)
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, 'Invalid input');

  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');

  const isAssignee = String(task.assignedUserId) === String(req.user._id);
  const isManager = req.user.role === ROLES.MANAGER;
  if (!isAssignee && !isManager) throw new ApiError(403, 'Forbidden');

  if (task.status !== req.body.status) {
    task.status = req.body.status;
    task.history.push({ status: req.body.status, changedBy: req.user._id });
    await task.save();
  }

  const populated = await Task.findById(task._id)
    .populate('assignedUserId', 'name email role')
    .populate('createdBy', 'name email role');
  res.json({ success: true, data: populated });
});
