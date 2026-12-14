import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ProjectStatus = 'On track' | 'In review' | 'At risk';

export interface IProjectDocument extends Document {
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
  ownerId: string;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProjectDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    status: { type: String, enum: ['On track', 'In review', 'At risk'], default: 'On track' },
    dueDate: { type: String, required: true },
    memberIds: { type: [String], default: [] },
    ownerId: { type: String, required: true, index: true },
    workspaceId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

ProjectSchema.index({ ownerId: 1, createdAt: 1 });

export const ProjectModel: Model<IProjectDocument> =
  (mongoose.models.Project as Model<IProjectDocument> | undefined) ??
  mongoose.model<IProjectDocument>('Project', ProjectSchema);
