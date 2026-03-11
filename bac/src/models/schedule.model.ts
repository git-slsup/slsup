import mongoose, { Schema, Document } from 'mongoose';

export interface ISchedule extends Document {
    course_id: string; // References Course.course_id
    days: string; // 'MWF', 'TTh'
    start_time: string; // Time string or could be specialized
    end_time: string;
    room: string;
    semester: string;
    academic_year: string;
}

const ScheduleSchema: Schema = new Schema({
    course_id: { type: String, required: true, ref: 'Course' },
    days: { type: String, required: true },
    start_time: { type: String, required: true }, // Keeping as string to match SQL TIME roughly
    end_time: { type: String, required: true },
    room: { type: String, required: true },
    semester: { type: String, required: true },
    academic_year: { type: String, required: true },
});

export default mongoose.model<ISchedule>('Schedule', ScheduleSchema);
