import express from 'express';
import Course from '../models/course.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course management
 */

/**
 * @swagger
 * /courses:
 *   get:
 *     summary: Get all courses
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: List of courses
 *   post:
 *     summary: Create a course
 *     tags: [Courses]
 *     responses:
 *       201:
 *         description: Course created
 */
router
    .route('/')
    .get(factory.getAll(Course))
    .post(restrictTo('admin', 'registrar', 'department_head'), factory.createOne(Course));

/**
 * @swagger
 * /courses/{id}:
 *   get:
 *     summary: Get a course
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: Course details
 *   patch:
 *     summary: Update a course
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: Course updated
 *   delete:
 *     summary: Delete a course
 *     tags: [Courses]
 *     responses:
 *       204:
 *         description: Course deleted
 */
router
    .route('/:id')
    .get(factory.getOne(Course, [
        {
            path: 'instructor_id',
            populate: { path: 'user_id' },
            options: { strictPopulate: false }
        }
    ]))
    .patch(restrictTo('admin', 'registrar', 'department_head', 'faculty'), factory.updateOne(Course))
    .delete(restrictTo('admin', 'registrar', 'department_head'), factory.deleteOne(Course));

export default router;
