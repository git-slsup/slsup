import express from 'express';
import { CourseFeedback } from '../models/support.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Course Feedback
 *   description: Course feedback management
 */

/**
 * @swagger
 * /course-feedback:
 *   get:
 *     summary: Get all course feedback
 *     tags: [Course Feedback]
 *     responses:
 *       200:
 *         description: List of course feedback
 *   post:
 *     summary: Create course feedback
 *     tags: [Course Feedback]
 *     responses:
 *       201:
 *         description: Course feedback created
 */
router.route('/')
    .get(factory.getAll(CourseFeedback))
    .post(factory.createOne(CourseFeedback));

/**
 * @swagger
 * /course-feedback/{id}:
 *   get:
 *     summary: Get course feedback
 *     tags: [Course Feedback]
 *     responses:
 *       200:
 *         description: Course feedback details
 *   patch:
 *     summary: Update course feedback
 *     tags: [Course Feedback]
 *     responses:
 *       200:
 *         description: Course feedback updated
 *   delete:
 *     summary: Delete course feedback
 *     tags: [Course Feedback]
 *     responses:
 *       204:
 *         description: Course feedback deleted
 */
router.route('/:id')
    .get(factory.getOne(CourseFeedback))
    .patch(restrictTo('admin'), factory.updateOne(CourseFeedback))
    .delete(restrictTo('admin'), factory.deleteOne(CourseFeedback));

export default router;
