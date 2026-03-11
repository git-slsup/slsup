import mongoose, { Schema, Document } from 'mongoose';

// --- Support Tickets ---
export interface ISupportTicket extends Document {
    ticket_number: string;
    student_id: string;
    category: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: 'open' | 'pending' | 'closed';
    issue_type?: string;
    browser?: string;
    device_type?: string;
    steps_to_reproduce?: string;
    created_at: Date;
    updated_at: Date;
}

const SupportTicketSchema: Schema = new Schema(
    {
        ticket_number: { type: String, required: true, unique: true },
        student_id: { type: String, required: true, ref: 'Student' },
        category: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        status: {
            type: String,
            enum: ['open', 'pending', 'closed'],
            default: 'open',
        },
        issue_type: { type: String },
        browser: { type: String },
        device_type: { type: String },
        steps_to_reproduce: { type: String },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export const SupportTicket = mongoose.model<ISupportTicket>('SupportTicket', SupportTicketSchema);

// --- Course Feedback ---
export interface ICourseFeedback extends Document {
    student_id: string;
    course_id: string;
    instructor_name?: string;
    content_rating: number;
    teaching_rating: number;
    satisfaction_rating: number;
    comments?: string;
    submitted_at: Date;
}

const CourseFeedbackSchema: Schema = new Schema({
    student_id: { type: String, required: true, ref: 'Student' },
    course_id: { type: String, required: true, ref: 'Course' },
    instructor_name: { type: String },
    content_rating: { type: Number, required: true, min: 1, max: 5 },
    teaching_rating: { type: Number, required: true, min: 1, max: 5 },
    satisfaction_rating: { type: Number, required: true, min: 1, max: 5 },
    comments: { type: String },
    submitted_at: { type: Date, default: Date.now },
});

export const CourseFeedback = mongoose.model<ICourseFeedback>('CourseFeedback', CourseFeedbackSchema);
