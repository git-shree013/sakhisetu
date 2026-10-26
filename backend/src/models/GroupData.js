import mongoose from 'mongoose';

const groupDataSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  members: { type: [mongoose.Schema.Types.Mixed], default: [] },
  savings: { type: [mongoose.Schema.Types.Mixed], default: [] },
  loans: { type: [mongoose.Schema.Types.Mixed], default: [] },
  meetings: { type: [mongoose.Schema.Types.Mixed], default: [] },
  payments: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { timestamps: true });

export default mongoose.model('GroupData', groupDataSchema);
