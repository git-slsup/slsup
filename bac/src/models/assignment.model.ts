import mongoose, { Schema, Document } from 'mongoose';

// --- Assignment ---
export interface IAssignment extends Document {
    _id: any;
    course_id: string; // Ref Course
    title: string;
    type: 'assignment' | 'quiz';
    description?: string;
    due_date: Date;
    max_score: number;
    semester: string;
    academic_year: string;
    created_at: Date;
}

const AssignmentSchema: Schema = new Schema({
    _id: { type: String },
    course_id: { type: String, required: true, ref: 'Course' },
    title: { type: String, required: true },
    type: { type: String, enum: ['assignment', 'quiz'], required: true },
    description: { type: String },
    due_date: { type: Date, required: true },
    max_score: { type: Number, default: 100 },
    semester: { type: String, required: true },
    academic_year: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
});

export const Assignment = mongoose.model<IAssignment>('Assignment', AssignmentSchema);

// --- Submission ---
export interface ISubmission extends Document {
    assignment_id: string; // Ref Assignment
    student_id: string; // Ref Student
    file_url: string;
    file_name: string;
    public_id: string;
    status: 'pending' | 'accepted' | 'rejected';
    score?: number;
    submitted_at: Date;
    graded_at?: Date;
}

const SubmissionSchema: Schema = new Schema({
    assignment_id: { type: String, required: true, ref: 'Assignment' },
    student_id: { type: String, required: true, ref: 'Student' },
    file_url: { type: String, required: true },
    file_name: { type: String, required: true },
    public_id: { type: String, required: true },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    score: { type: Number },
    submitted_at: { type: Date, default: Date.now },
    graded_at: { type: Date },
});

SubmissionSchema.index({ assignment_id: 1, student_id: 1 }, { unique: true });

export const Submission = mongoose.model<ISubmission>('Submission', SubmissionSchema);
