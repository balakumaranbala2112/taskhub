import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IWorkspaceMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface IWorkspaceDocument extends Document {
  name: string;
  ownerId: string;
  members: IWorkspaceMember[];
  isDemo: boolean;
  seeded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceMemberSchema = new Schema<IWorkspaceMember>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    role: { type: String, default: 'Member', trim: true, maxlength: 120 },
    avatar: { type: String, default: '' },
  },
  { _id: false }
);

const WorkspaceSchema = new Schema<IWorkspaceDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    ownerId: { type: String, required: true, unique: true },
    members: { type: [WorkspaceMemberSchema], default: [] },
    isDemo: { type: Boolean, default: false },
    seeded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const WorkspaceModel: Model<IWorkspaceDocument> =
  (mongoose.models.Workspace as Model<IWorkspaceDocument> | undefined) ??
  mongoose.model<IWorkspaceDocument>('Workspace', WorkspaceSchema);
