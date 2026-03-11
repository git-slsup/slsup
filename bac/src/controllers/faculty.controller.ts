import { Request, Response, NextFunction } from 'express';
import Course from '../models/course.model';
import Enrollment from '../models/enrollment.model';
import { catchAsync } from '../utils/catchAsync';

export const getFacultyStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { faculty_id } = req.query;

    if (!faculty_id) {
        return res.status(400).json({
            status: 'fail',
            message: 'Please provide a faculty_id'
        });
    }

    // 1. Get all courses for this instructor
    const courses = await Course.find({ instructor_id: faculty_id as string });

    // We need the internal course_id (the custom string one, but actually the model uses course_id as unique key)
    const courseIds = courses.map(c => c.course_id);

    // 2. Count active courses
    const activeCourses = courses.filter(c => c.status === 'active').length;

    // 3. Count unique students enrolled in these courses
    const enrollments = await Enrollment.find({ course_id: { $in: courseIds } });
    const uniqueStudents = new Set(enrollments.map(e => e.student_id)).size;

    res.status(200).json({
        status: 'success',
        data: {
            totalStudents: uniqueStudents,
            activeCourses,
            totalCourses: courses.length,
            pendingGrades: 0 // Placeholder or calculate if needed
        }
    });
});
