import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IRefreshTokenDocument extends Document {
  userId: string;
  familyId: string;
  jti: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByHash: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const RefreshTokenSchema = new Schema<IRefreshTokenDocument>(
  {
    userId: { type: String, required: true, index: true },
    familyId: { type: String, required: true, index: true },
    jti: { type: String, required: true, unique: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    revokedAt: { type: Date, default: null },
    replacedByHash: { type: String, default: null },
  },
  { timestamps: true }
);

export const RefreshTokenModel: Model<IRefreshTokenDocument> =
  (mongoose.models.RefreshToken as Model<IRefreshTokenDocument> | undefined) ??
  mongoose.model<IRefreshTokenDocument>('RefreshToken', RefreshTokenSchema);
