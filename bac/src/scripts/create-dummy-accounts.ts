import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model';
import { UserRole } from '../models/role.model';
import Faculty from '../models/faculty.model';
import bcrypt from 'bcryptjs';

dotenv.config();

async function createDummyAccounts() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/slsu_portal';

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB.');

        // 1. Create Admin
        const adminId = 'ADM-2026-001';
        const adminPasswordHash = await bcrypt.hash('admin123', 12);
        let admin = await User.findOneAndUpdate(
            { _id: adminId },
            {
                _id: adminId,
                user_id: adminId,
                first_name: 'System',
                last_name: 'Admin',
                email: 'admin@slsu.edu.ph',
                password_hash: adminPasswordHash,
                role: 'admin',
                status: 'active'
            },
            { upsert: true, new: true }
        );
        console.log('Admin user created/updated.');

        await UserRole.findOneAndUpdate(
            { user_id: adminId, role_id: 'R-003' },
            { user_id: adminId, role_id: 'R-003', effective_date: new Date() },
            { upsert: true }
        );
        console.log('Admin role assigned.');

        // 2. Create Instructor
        const facultyId = 'FAC-2026-001';
        const instructorPasswordHash = await bcrypt.hash('instructor123', 12);
        let instructor = await User.findOneAndUpdate(
            { _id: facultyId },
            {
                _id: facultyId,
                user_id: facultyId,
                first_name: 'John',
                last_name: 'Doe',
                email: 'johndoe@slsu.edu.ph',
                password_hash: instructorPasswordHash,
                role: 'faculty',
                status: 'active'
            },
            { upsert: true, new: true }
        );
        console.log('Instructor user created/updated.');

        await UserRole.findOneAndUpdate(
            { user_id: facultyId, role_id: 'R-002' },
            { user_id: facultyId, role_id: 'R-002', effective_date: new Date() },
            { upsert: true }
        );
        console.log('Instructor role assigned.');

        let facultyProfile = await Faculty.findOneAndUpdate(
            { _id: facultyId },
            {
                _id: facultyId,
                user_id: facultyId,
                title: 'Prof.',
                department: 'College of Computer Studies',
                position: 'Associate Professor'
            },
            { upsert: true, new: true }
        );
        console.log('Faculty profile created/updated.');

        console.log('Dummy accounts setup complete.');

        console.log('\n--- Credentials ---');
        console.log('Admin: admin@slsu.edu.ph / admin123');
        console.log('Instructor: johndoe@slsu.edu.ph / instructor123');

        process.exit(0);
    } catch (error) {
        console.error('Error creating dummy accounts:', error);
        process.exit(1);
    }
}

createDummyAccounts();
