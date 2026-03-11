import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
    _id: any;
    student_id: string;
    course_id: string;
    semester: string;
    academic_year: string;
    status: 'enrolled' | 'dropped' | 'completed';
    enrolled_at: Date;
}

const EnrollmentSchema: Schema = new Schema({
    _id: { type: String },
    student_id: { type: String, required: true, ref: 'Student' },
    course_id: { type: String, required: true, ref: 'Course' },
    semester: { type: String, required: true },
    academic_year: { type: String, required: true },
    status: {
        type: String,
        enum: ['enrolled', 'dropped', 'completed'],
        default: 'enrolled',
    },
    enrolled_at: { type: Date, default: Date.now },
});

// Composite unique index
EnrollmentSchema.index(
    { student_id: 1, course_id: 1, semester: 1, academic_year: 1 },
    { unique: true }
);

export default mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
