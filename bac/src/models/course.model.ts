import mongoose, { Schema, Document } from 'mongoose';

export interface ICourse extends Document {
    _id: any;
    course_id: string;
    course_title: string;
    units: number;
    department?: string;
    instructor_id?: string;
    academic_year: string;
    semester: string;
    schedule_day?: string;
    schedule_time?: string;
    room?: string;
    status: 'active' | 'inactive';
}

const CourseSchema: Schema = new Schema({
    _id: { type: String },
    course_id: { type: String, required: true, unique: true },
    course_title: { type: String, required: true },
    units: { type: Number, required: true },
    department: { type: String },
    instructor_id: { type: String, ref: 'Faculty' },
    semester: { type: String, required: true },
    academic_year: { type: String, required: true },
    schedule_day: { type: String },
    schedule_time: { type: String },
    room: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
});

export default mongoose.model<ICourse>('Course', CourseSchema);
