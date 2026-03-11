import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
    _id: any;
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    password_hash: string;
    role: 'student' | 'faculty' | 'admin' | 'registrar';
    phone?: string;
    photo_url?: string;
    status: 'active' | 'inactive' | 'pending';
    recovery_code?: string;
    created_at: Date;
    updated_at: Date;
    correctPassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
    {
        _id: { type: String },
        user_id: { type: String, required: true, unique: true },
        first_name: { type: String, required: true },
        last_name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password_hash: { type: String, required: true, select: false },
        role: {
            type: String,
            required: true,
            enum: ['student', 'faculty', 'admin', 'registrar'],
            default: 'student'
        },
        phone: { type: String },
        photo_url: { type: String },
        status: {
            type: String,
            enum: ['active', 'inactive', 'pending'],
            default: 'active',
        },
        recovery_code: { type: String },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

// Hashing password for encryption
UserSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password_hash')) return next();
    this.password_hash = await bcrypt.hash(this.password_hash, 12);
    next();
});

// Method to verify password
UserSchema.methods.correctPassword = async function (
    candidatePassword: string
): Promise<boolean> {
    return await bcrypt.compare(candidatePassword, this.password_hash);
};

export default mongoose.model<IUser>('User', UserSchema);
