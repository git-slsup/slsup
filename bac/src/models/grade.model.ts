import mongoose, { Schema, Document } from 'mongoose';

export interface IGrade extends Document {
    student_id: string;
    course_id: string;
    section?: string;
    semester: string;
    academic_year: string;
    midterm?: number;
    final?: number;
    re_exam?: number;
    remarks?: string;
    graded_by?: string;
    graded_at?: Date;
}

const GradeSchema: Schema = new Schema({
    student_id: { type: String, required: true, ref: 'Student' },
    course_id: { type: String, required: true, ref: 'Course' },
    section: { type: String },
    semester: { type: String, required: true },
    academic_year: { type: String, required: true },
    midterm: { type: Number },
    final: { type: Number },
    re_exam: { type: Number },
    remarks: { type: String },
    graded_by: { type: String },
    graded_at: { type: Date, default: Date.now },
});

GradeSchema.index(
    { student_id: 1, course_id: 1, semester: 1, academic_year: 1 },
    { unique: true }
);

export default mongoose.model<IGrade>('Grade', GradeSchema);
