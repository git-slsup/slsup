import axios from 'axios';
import { logger } from '../utils/logger';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle 401s
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Clear local storage and redirect to login
            logger.error(`401 Unauthorized detected from: ${error.config.url}`);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Hard redirect to ensure state is cleared
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: (credentials: any) => api.post('/auth/login', credentials),
    register: (data: any) => api.post('/auth/register', data),
    updatePassword: (data: any) => api.post('/users/updateMyPassword', data),
    getProfile: () => api.get('/users/me'),
    updateProfile: (data: any) => api.patch('/users/updateMe', data),
};

export const userApi = {
    // Basic CRUD
    getAllUsers: () => api.get('/users'),
    createUser: (data: any) => api.post('/auth/register', data), // Admin can use register
    deleteUser: (id: string) => api.delete(`/users/${id}`),

    // Data fetching helpers
    getStudentByUserId: (userId: string) => api.get(`/students?student_id=${userId}`),
    getFacultyByUserId: (userId: string) => api.get(`/faculty?user_id=${userId}`),
    getStudentGrades: (studentId: string) => api.get(`/grades?student_id=${studentId}`),
    getGradesByCourse: (courseId: string) => api.get(`/grades?course_id=${courseId}`),
    saveGrade: (data: any) => api.post('/grades', data), // Assumes upsert or create. If update needed, might need check.
    updateGrade: (id: string, data: any) => api.patch(`/grades/${id}`, data),
    // Faculty specific
    getCoursesByInstructor: (instructorId: string) => api.get(`/courses?instructor_id=${instructorId}`),
    updateCourse: (id: string, data: any) => api.patch(`/courses/${id}`, data),
    getEnrollmentsByCourse: (courseId: string) => api.get(`/enrollments?course_id=${courseId}`),
    getStudentEnrollments: (studentId: string) => api.get(`/enrollments?student_id=${studentId}`),
    getFacultyStats: (facultyId: string) => api.get(`/faculty/stats?faculty_id=${facultyId}`),
    getSystemStats: () => api.get('/users/stats'),

    // General Features
    getAnnouncements: () => api.get('/announcements'),
    createAnnouncement: (data: any) => api.post('/announcements', data),
    updateAnnouncement: (id: string, data: any) => api.patch(`/announcements/${id}`, data),
    deleteAnnouncement: (id: string) => api.delete(`/announcements/${id}`),
    getAssignments: () => api.get('/assignments'), // Add filters as needed
    getStudentAssignments: (studentId: string) => api.get(`/submissions?student_id=${studentId}`), // Actually we might need assignments per course or something. 
    // Let's stick to standard CRUD for now and refine.
    // Better: get assignments by course? Or all? User requested "functional".
    // Let's assume getAssignments returns all for now, probably need filtering.

    getMessages: (userId: string) => api.get(`/messages?receiver_id=${userId}`),
    sendMessage: (data: any) => api.post('/messages', data),

    submitSupportTicket: (data: any) => api.post('/support-tickets', data),
    getSupportTickets: () => api.get('/support-tickets'),
    updateSupportTicket: (id: string, data: any) => api.patch(`/support-tickets/${id}`, data),
    getSupportTicketsByStudent: (studentId: string) => api.get(`/support-tickets?student_id=${studentId}`),
    submitCourseFeedback: (data: any) => api.post('/course-feedbacks', data),

    // Submission
    submitAssignment: (formData: FormData) => api.post('/submissions', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
    getSubmissions: (params: any = {}) => api.get('/submissions', { params }),
    getStudentSubmissions: (studentId: string) => api.get(`/submissions?student_id=${studentId}`),
    updateSubmissionStatus: (id: string, data: any) => api.patch(`/submissions/${id}/status`, data),
    // Activity Logs
    getActivityLogs: () => api.get('/activity-logs'),
    deleteActivityLog: (id: string) => api.delete(`/activity-logs/${id}`),

    // Messages Management
    markMessageRead: (id: string) => api.patch(`/messages/${id}`, { is_read: true }),
    deleteMessage: (id: string) => api.delete(`/messages/${id}`),

    // Support Ticket Deletion
    deleteSupportTicket: (id: string) => api.delete(`/support-tickets/${id}`),
};

export default api;
