import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IActivityDocument extends Document {
  ownerId: string;
  workspaceId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  message: string;
  taskId?: string;
  projectId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySchema = new Schema<IActivityDocument>(
  {
    ownerId: { type: String, required: true, index: true },
    workspaceId: { type: String, required: true, index: true },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true, maxlength: 120 },
    actorAvatar: { type: String, default: '' },
    message: { type: String, required: true, maxlength: 300 },
    taskId: { type: String },
    projectId: { type: String },
  },
  { timestamps: true }
);

ActivitySchema.index({ ownerId: 1, createdAt: -1 });

export const ActivityModel: Model<IActivityDocument> =
  (mongoose.models.Activity as Model<IActivityDocument> | undefined) ??
  mongoose.model<IActivityDocument>('Activity', ActivitySchema);
