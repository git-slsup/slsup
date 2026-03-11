import express from 'express';
import Student from '../models/student.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();

// Protect all routes
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Students
 *   description: Student management
 */

/**
 * @swagger
 * /students:
 *   get:
 *     summary: Get all students
 *     tags: [Students]
 *     responses:
 *       200:
 *         description: List of students
 *   post:
 *     summary: Create a student
 *     tags: [Students]
 *     responses:
 *       201:
 *         description: Student created
 */
router
    .route('/')
    .get(factory.getAll(Student))
    .post(restrictTo('admin', 'registrar'), factory.createOne(Student));

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: Get a student
 *     tags: [Students]
 *     requestBody:
 *       required: false
 *     responses:
 *       200:
 *         description: Student details
 *   patch:
 *     summary: Update a student
 *     tags: [Students]
 *     responses:
 *       200:
 *         description: Student updated
 *   delete:
 *     summary: Delete a student
 *     tags: [Students]
 *     responses:
 *       204:
 *         description: Student deleted
 */
router
    .route('/:id')
    .get(factory.getOne(Student))
    .patch(restrictTo('admin', 'registrar'), factory.updateOne(Student))
    .delete(restrictTo('admin', 'registrar'), factory.deleteOne(Student));

export default router;
