import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
    user_id?: string;
    action: string;
    description: string;
    logged_at: Date;
}

const ActivityLogSchema: Schema = new Schema({
    user_id: { type: String, ref: 'User' },
    action: { type: String, required: true },
    description: { type: String, required: true },
    logged_at: { type: Date, default: Date.now },
});

export default mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
