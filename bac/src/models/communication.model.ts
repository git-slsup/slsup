import mongoose, { Schema, Document } from 'mongoose';

// --- Messages ---
export interface IMessage extends Document {
    sender_id: string;
    receiver_id: string;
    subject?: string;
    content: string;
    is_read: boolean;
    sent_at: Date;
}

const MessageSchema: Schema = new Schema({
    sender_id: { type: String, required: true, ref: 'User' },
    receiver_id: { type: String, required: true, ref: 'User' },
    subject: { type: String },
    content: { type: String, required: true },
    is_read: { type: Boolean, default: false },
    sent_at: { type: Date, default: Date.now },
});

export const Message = mongoose.model<IMessage>('Message', MessageSchema);

// --- Announcements ---
export interface IAnnouncement extends Document {
    _id: any;
    title: string;
    content: string;
    posted_by: string;
    posted_at: Date;
    updated_at: Date;
    status: 'draft' | 'published' | 'archived';
}

const AnnouncementSchema: Schema = new Schema(
    {
        _id: { type: String },
        title: { type: String, required: true },
        content: { type: String, required: true },
        posted_by: { type: String, required: true, ref: 'User' },
        status: {
            type: String,
            enum: ['draft', 'published', 'archived'],
            default: 'published',
        },
    },
    {
        timestamps: { createdAt: 'posted_at', updatedAt: 'updated_at' },
    }
);

export const Announcement = mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
