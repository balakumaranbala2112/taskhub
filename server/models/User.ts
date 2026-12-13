import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  dailyDigest: boolean;
  theme: 'light' | 'dark';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'Product Lead · TaskHub Workspace', maxlength: 120 },
    avatar: { type: String, default: '' },
    dailyDigest: { type: Boolean, default: true },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  },
  { timestamps: true }
);

export const UserModel: Model<IUserDocument> =
  (mongoose.models.User as Model<IUserDocument> | undefined) ??
  mongoose.model<IUserDocument>('User', UserSchema);
