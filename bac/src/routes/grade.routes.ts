import express from 'express';
import Grade from '../models/grade.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Grades
 *   description: Grade management
 */

/**
 * @swagger
 * /grades:
 *   get:
 *     summary: Get all grades
 *     tags: [Grades]
 *     responses:
 *       200:
 *         description: List of grades
 *   post:
 *     summary: Create a grade
 *     tags: [Grades]
 *     responses:
 *       201:
 *         description: Grade created
 */
router.route('/')
    .get(factory.getAll(Grade, [
        {
            path: 'student_id',
            populate: {
                path: 'user_id',
                options: { strictPopulate: false }
            }
        },
        { path: 'course_id' }
    ]))
    .post(restrictTo('admin', 'faculty', 'registrar'), factory.createOne(Grade));

/**
 * @swagger
 * /grades/{id}:
 *   get:
 *     summary: Get a grade
 *     tags: [Grades]
 *     responses:
 *       200:
 *         description: Grade details
 *   patch:
 *     summary: Update a grade
 *     tags: [Grades]
 *     responses:
 *       200:
 *         description: Grade updated
 *   delete:
 *     summary: Delete a grade
 *     tags: [Grades]
 *     responses:
 *       204:
 *         description: Grade deleted
 */
router.route('/:id')
    .get(factory.getOne(Grade))
    .patch(restrictTo('admin', 'faculty', 'registrar'), factory.updateOne(Grade))
    .delete(restrictTo('admin', 'registrar'), factory.deleteOne(Grade));

export default router;
