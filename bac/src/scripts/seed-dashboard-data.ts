import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../models/course.model';
import Enrollment from '../models/enrollment.model';
import { Announcement } from '../models/communication.model';
import { Assignment } from '../models/assignment.model';
import Faculty from '../models/faculty.model';
import Student from '../models/student.model';
import User from '../models/user.model';
import bcrypt from 'bcryptjs';

dotenv.config();

async function seedDashboardData() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/slsu_portal';

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB.');

        // 0. Clear existing data to avoid unique constraint issues with new _id strategy
        // We preserve baseline Users and Faculty created by create-dummy-accounts.ts
        await Student.deleteMany({});
        await Course.deleteMany({});
        await Enrollment.deleteMany({});
        await Announcement.deleteMany({});
        await Assignment.deleteMany({});
        console.log('Cleared existing student, enrollment, and course data.');

        // 1. Ensure Dummy Instructor & Admin exist
        const facultyId = 'FAC-2026-001';
        const adminId = 'ADM-2026-001';
        const faculty = await Faculty.findOne({ _id: facultyId });
        if (!faculty) {
            console.log('Dummy faculty not found. Please run create-dummy-accounts.ts first.');
            return;
        }

        // 2. Create sample Courses
        const courses = [
            { _id: 'CS311', course_id: 'CS311', course_title: 'Software Engineering', units: 3, instructor_id: facultyId, semester: 'First Semester', academic_year: '2025-2026', status: 'active' },
            { _id: 'CS312', course_id: 'CS312', course_title: 'Database Systems', units: 3, instructor_id: facultyId, semester: 'First Semester', academic_year: '2025-2026', status: 'active' },
            { _id: 'GE101', course_id: 'GE101', course_title: 'Understanding the Self', units: 3, instructor_id: facultyId, semester: 'First Semester', academic_year: '2025-2026', status: 'active' }
        ];

        for (const c of courses) {
            await Course.findOneAndUpdate({ _id: c._id }, c, { upsert: true });
        }
        console.log('Sample courses created/updated.');

        // 3. Create sample Student
        const studentId = 'STUD-2026-001';
        const studentPasswordHash = await bcrypt.hash('student123', 12);
        await User.findOneAndUpdate(
            { _id: studentId },
            {
                _id: studentId,
                user_id: studentId,
                first_name: 'Jane',
                last_name: 'Student',
                email: 'jane@slsu.edu.ph',
                password_hash: studentPasswordHash,
                role: 'student',
                status: 'active'
            },
            { upsert: true, new: true }
        );
        console.log('Sample student user created/updated.');

        await Student.findOneAndUpdate(
            { _id: studentId },
            {
                _id: studentId,
                user_id: studentId,
                course_name: 'BS Computer Science',
                year_level: '3rd Year',
                enrollment_status: 'enrolled',
                date_of_birth: new Date('2004-05-15'),
                gender: 'Female',
                nationality: 'Filipino'
            },
            { upsert: true, new: true }
        );
        console.log('Sample student profile created/updated.');

        // 4. Enroll Student in courses
        for (const c of courses) {
            const enrollmentId = `${studentId}_${c.course_id}`;
            await Enrollment.findOneAndUpdate(
                { _id: enrollmentId },
                { _id: enrollmentId, student_id: studentId, course_id: c.course_id, semester: 'First Semester', academic_year: '2025-2026', status: 'enrolled' },
                { upsert: true }
            );
        }
        console.log('Student enrolled in sample courses.');

        // 5. Create sample Announcements
        const announcements = [
            { _id: 'ANN-001', title: 'Midterm Examination Schedule', content: 'The midterm examinations will start from March 15 to March 20, 2026. Please check your schedule.', posted_by: adminId, status: 'published' },
            { _id: 'ANN-002', title: 'Campus Maintenance Notice', content: 'Scheduled power interruption on March 12, 2026 for system maintenance.', posted_by: adminId, status: 'published' }
        ];

        for (const a of announcements) {
            await Announcement.findOneAndUpdate({ _id: a._id }, a, { upsert: true });
        }
        console.log('Sample announcements created.');

        // 6. Create sample Assignments
        const assignments = [
            { _id: 'ASG-001', title: 'Software Requirements Specification', course_id: 'CS311', type: 'assignment', due_date: new Date('2026-03-25'), description: 'Submit the initial draft of SRS doc.', semester: 'First Semester', academic_year: '2025-2026' },
            { _id: 'ASG-002', title: 'ER Diagram Exercise', course_id: 'CS312', type: 'assignment', due_date: new Date('2026-03-20'), description: 'Draw the ERD for a library system.', semester: 'First Semester', academic_year: '2025-2026' }
        ];

        for (const as of assignments) {
            await Assignment.findOneAndUpdate({ _id: as._id }, as, { upsert: true });
        }
        console.log('Sample assignments created.');

        console.log('Dashboard data seeding complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
}

seedDashboardData();
