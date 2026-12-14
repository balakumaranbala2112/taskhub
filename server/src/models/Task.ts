import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'High' | 'Medium' | 'Low' | 'Overdue';

export interface ISubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ITaskComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface ITaskDocument extends Document {
  code: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  ownerId: string;
  workspaceId: string;
  subtasks: ISubtask[];
  comments: ITaskComment[];
  completedAt?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubtaskSchema = new Schema<ISubtask>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const TaskCommentSchema = new Schema<ITaskComment>(
  {
    id: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorAvatar: { type: String, default: '' },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const TaskSchema = new Schema<ITaskDocument>(
  {
    code: { type: String, required: true, trim: true, maxlength: 20 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    projectId: { type: String, required: true, index: true },
    status: { type: String, enum: ['To Do', 'In Progress', 'Completed'], default: 'To Do', index: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low', 'Overdue'], default: 'Medium' },
    dueDate: { type: String, required: true },
    assigneeId: { type: String, required: true },
    ownerId: { type: String, required: true, index: true },
    workspaceId: { type: String, required: true, index: true },
    subtasks: { type: [SubtaskSchema], default: [] },
    comments: { type: [TaskCommentSchema], default: [] },
    completedAt: { type: String, default: null },
  },
  { timestamps: true }
);

TaskSchema.index({ ownerId: 1, code: 1 }, { unique: true });
TaskSchema.index({ ownerId: 1, status: 1, dueDate: 1 });
TaskSchema.index({ ownerId: 1, projectId: 1 });

export const TaskModel: Model<ITaskDocument> =
  (mongoose.models.Task as Model<ITaskDocument> | undefined) ??
  mongoose.model<ITaskDocument>('Task', TaskSchema);
