import express from 'express';
import Enrollment from '../models/enrollment.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: Enrollment management
 */

/**
 * @swagger
 * /enrollments:
 *   get:
 *     summary: Get all enrollments
 *     tags: [Enrollments]
 *     responses:
 *       200:
 *         description: List of enrollments
 *   post:
 *     summary: Create an enrollment
 *     tags: [Enrollments]
 *     responses:
 *       201:
 *         description: Enrollment created
 */
router.route('/')
    .get(factory.getAll(Enrollment, [
        {
            path: 'course_id',
            populate: {
                path: 'instructor_id',
                populate: {
                    path: 'user_id'
                },
                options: { strictPopulate: false }
            }
        },
        {
            path: 'student_id',
            populate: {
                path: 'user_id',
                options: { strictPopulate: false }
            }
        }
    ]))
    .post(restrictTo('admin', 'registrar'), factory.createOne(Enrollment));

/**
 * @swagger
 * /enrollments/{id}:
 *   get:
 *     summary: Get an enrollment
 *     tags: [Enrollments]
 *     responses:
 *       200:
 *         description: Enrollment details
 *   patch:
 *     summary: Update an enrollment
 *     tags: [Enrollments]
 *     responses:
 *       200:
 *         description: Enrollment updated
 *   delete:
 *     summary: Delete an enrollment
 *     tags: [Enrollments]
 *     responses:
 *       204:
 *         description: Enrollment deleted
 */
router.route('/:id')
    .get(factory.getOne(Enrollment))
    .patch(restrictTo('admin', 'registrar'), factory.updateOne(Enrollment))
    .delete(restrictTo('admin', 'registrar'), factory.deleteOne(Enrollment));

export default router;
