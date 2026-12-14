import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  theme: 'light' | 'dark';
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'Workspace Owner', trim: true, maxlength: 120 },
    avatar: { type: String, default: '' },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument> | undefined) ??
  mongoose.model<IUserDocument>('User', UserSchema);
