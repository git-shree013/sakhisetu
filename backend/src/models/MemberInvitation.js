import mongoose from 'mongoose';

const memberInvitationSchema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },
  usedAt: { type: Date, default: null }
}, { timestamps: true });

memberInvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('MemberInvitation', memberInvitationSchema);
