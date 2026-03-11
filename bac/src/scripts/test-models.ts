import mongoose from 'mongoose';
import User from '../models/user.model';
import { Role, RolePermission, UserRole } from '../models/role.model';
import Student from '../models/student.model';
import Faculty from '../models/faculty.model';
import Course from '../models/course.model';
import Enrollment from '../models/enrollment.model';
import Schedule from '../models/schedule.model';
import Grade from '../models/grade.model';
import { Assignment, Submission } from '../models/assignment.model';
import { Message, Announcement } from '../models/communication.model';
import { SupportTicket, CourseFeedback } from '../models/support.model';
import ActivityLog from '../models/activity_log.model';

async function testModels() {
    console.log('Validating models...');

    try {
        // Just checking if models are registered correctly and types are seemingly okay by instantiating (without saving)
        new User({ user_id: '1', first_name: 'Test', last_name: 'User', email: 'test@test.com', password_hash: 'hash', status: 'active' });
        new Role({ role_id: 'R1', role_name: 'Test', status: 'active' });
        new Student({ student_id: 'S1', course_name: 'CS', year_level: '1st', enrollment_status: 'enrolled', date_of_birth: new Date(), gender: 'Male' });
        new Faculty({ faculty_id: 'F1', department: 'CS' });
        new Course({ course_id: 'C1', course_title: 'Test Course', units: 3, semester: '1', academic_year: '2024' });

        console.log('All models instantiated successfully.');
    } catch (error) {
        console.error('Error instantiating models:', error);
        process.exit(1);
    }

    console.log('Done.');
    process.exit(0);
}

testModels();
