import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Enrollment from './src/models/enrollment.model';
import Student from './src/models/student.model';
import User from './src/models/user.model';
import Course from './src/models/course.model';

dotenv.config();

async function debugEnrollment() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/slsu_portal';

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB.');

        const studentId = 'STUD-2026-001';
        console.log('Querying enrollments for student_id:', studentId);

        try {
            const enrollments = await Enrollment.find({ student_id: studentId })
                .populate({ path: 'course_id' })
                .populate({ path: 'student_id', populate: { path: 'user_id' } });

            console.log('Enrollments found:', enrollments.length);
            if (enrollments.length > 0) {
                const enc = enrollments[0] as any;
                console.log('ID:', enc._id);
                console.log('Course:', enc.course_id?.course_title);
                console.log('Student:', enc.student_id?._id);
                console.log('User First Name:', enc.student_id?.user_id?.first_name);
            }
        } catch (err: any) {
            console.error('ERROR during query/population:');
            console.error(err.message);
            console.error(err.stack);
        }

        process.exit(0);
    } catch (error) {
        console.error('Connection error:', error);
        process.exit(1);
    }
}

debugEnrollment();
