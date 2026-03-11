import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import compression from 'compression';
import { rateLimiter } from './middleware/rateLimiter';
import errorHandler from './middleware/errorHandler';
import { AppError } from './utils/AppError';
import logger from './utils/logger';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import { env } from './config/env';

// Route Imports
import authRouter from './routes/auth.routes';
import userRouter from './routes/user.routes';
import studentRouter from './routes/student.routes';
import facultyRouter from './routes/faculty.routes';
import courseRouter from './routes/course.routes';
import enrollmentRouter from './routes/enrollment.routes';
import scheduleRouter from './routes/schedule.routes';
import gradeRouter from './routes/grade.routes';
import assignmentRouter from './routes/assignment.routes';
import submissionRouter from './routes/submission.routes';
import messageRouter from './routes/message.routes';
import announcementRouter from './routes/announcement.routes';
import supportTicketRouter from './routes/support_ticket.routes';
import courseFeedbackRouter from './routes/course_feedback.routes';
import activityLogRouter from './routes/activity_log.routes';
import userRoleRouter from './routes/user_role.routes';

const app = express();

// Security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
}));

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rate Limiting
app.use('/api', rateLimiter);

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Compression
app.use(compression());

// Request Logger
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        logger.http(`${req.method} ${req.url}`);
    }
    next();
});

// Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/students', studentRouter);
app.use('/api/v1/faculty', facultyRouter);
app.use('/api/v1/courses', courseRouter);
app.use('/api/v1/enrollments', enrollmentRouter);
app.use('/api/v1/schedules', scheduleRouter);
app.use('/api/v1/grades', gradeRouter);
app.use('/api/v1/assignments', assignmentRouter);
app.use('/api/v1/submissions', submissionRouter);
app.use('/api/v1/messages', messageRouter);
app.use('/api/v1/announcements', announcementRouter);
app.use('/api/v1/support-tickets', supportTicketRouter);
app.use('/api/v1/course-feedback', courseFeedbackRouter);
app.use('/api/v1/activity-logs', activityLogRouter);
app.use('/api/v1/user-roles', userRoleRouter);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'API is running' });
});

// Root Handler
app.get('/', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Welcome to the SLSU Student Portal API!',
        health: 'running',
        version: '1.0.0',
        documentation: '/api-docs',
        api_root: '/api/v1'
    });
});

// API Info Handler
app.get('/api', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'API Root. Please use /api/v1 for endpoints.',
        endpoints: {
            auth: '/api/v1/auth',
            users: '/api/v1/users',
            students: '/api/v1/students',
            faculty: '/api/v1/faculty',
            courses: '/api/v1/courses',
            enrollments: '/api/v1/enrollments',
            schedules: '/api/v1/schedules',
            grades: '/api/v1/grades',
            assignments: '/api/v1/assignments',
            submissions: '/api/v1/submissions',
            messages: '/api/v1/messages',
            announcements: '/api/v1/announcements',
            support: '/api/v1/support-tickets',
            feedback: '/api/v1/course-feedback',
            activity: '/api/v1/activity-logs'
        }
    });
});

// API v1 Root Handler
app.get('/api/v1', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Welcome to the SLSU Student Portal API v1!',
        docs: '/api-docs'
    });
});


// 404 Handler
app.all('*', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(errorHandler);

export default app;
