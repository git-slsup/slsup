import mongoose, { Schema, Document } from 'mongoose';

export interface IFaculty extends Document {
    _id: any;
    user_id: string; // Ref User
    title?: string;
    department: string;
    position?: string;
}

const FacultySchema: Schema = new Schema({
    _id: { type: String },
    user_id: { type: String, required: true, unique: true, ref: 'User' },
    title: { type: String },
    department: { type: String, required: true },
    position: { type: String },
});

export default mongoose.model<IFaculty>('Faculty', FacultySchema);
