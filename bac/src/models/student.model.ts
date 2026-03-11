import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
    _id: any;
    user_id: string; // Ref User
    course_name: string;
    major?: string;
    year_level: string;
    enrollment_status: 'enrolled' | 'graduated' | 'dropped' | 'on_leave';
    date_of_birth: Date;
    gender: 'Male' | 'Female' | 'Other';
    nationality: string;
    civil_status?: string;
    address?: string;
    guardian_name?: string;
    guardian_relationship?: string;
    guardian_phone?: string;
    guardian_address?: string;
}

const StudentSchema: Schema = new Schema({
    _id: { type: String },
    user_id: { type: String, required: true, unique: true, ref: 'User' },
    course_name: { type: String, required: true },
    major: { type: String },
    year_level: { type: String, required: true },
    enrollment_status: {
        type: String,
        enum: ['enrolled', 'graduated', 'dropped', 'on_leave'],
        default: 'enrolled',
        required: true,
    },
    date_of_birth: { type: Date, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    nationality: { type: String, default: 'Filipino', required: true },
    civil_status: { type: String },
    address: { type: String },
    guardian_name: { type: String },
    guardian_relationship: { type: String },
    guardian_phone: { type: String },
    guardian_address: { type: String },
});

export default mongoose.model<IStudent>('Student', StudentSchema);
