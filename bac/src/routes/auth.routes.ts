import express from 'express';
import * as authController from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = express.Router();

const registerSchema = z.object({
    body: z.object({
        role: z.enum(['student', 'instructor']),
        first_name: z.string().min(1),
        last_name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(8),
        // Student Fields
        student_course: z.string().optional(),
        student_year_level: z.string().optional(),
        // Faculty Fields
        faculty_department: z.string().optional(),
        faculty_title: z.string().optional(),
    }).refine((data) => {
        if (data.role === 'student') {
            return !!data.student_course && !!data.student_year_level;
        }
        if (data.role === 'instructor') {
            return !!data.faculty_department;
        }
        return true;
    }, {
        message: "Required fields missing for the selected role",
        path: ["role"], // Use 'role' as path for error
    }),
});

const loginSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string().min(1),
    }),
});

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *                - name
 *                - email
 *                - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *                - email
 *                - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', validate(loginSchema), authController.login);

export default router;
