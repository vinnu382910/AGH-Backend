import mongoose from 'mongoose';
import { ALLOWED_STATUSES, TASK_STATUS } from '../constants.js';

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ALLOWED_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    changedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ALLOWED_STATUSES,
      default: TASK_STATUS.TODO,
      index: true
    },
    deadline: { type: Date, required: true, index: true },
    assignedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    history: { type: [historySchema], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);
