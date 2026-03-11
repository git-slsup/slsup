import express from 'express';
import { Submission } from '../models/assignment.model';
import * as factory from '../controllers/handlerFactory';
import * as submissionController from '../controllers/submission.controller';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Submissions
 *   description: Assignment submission management
 */

/**
 * @swagger
 * /submissions:
 *   get:
 *     summary: Get all submissions
 *     tags: [Submissions]
 *     responses:
 *       200:
 *         description: List of submissions
 *   post:
 *     summary: Create a submission
 *     tags: [Submissions]
 *     responses:
 *       201:
 *         description: Submission created
 */
const submissionPopOptions = [
    {
        path: 'assignment_id',
        populate: { path: 'course_id' }
    },
    {
        path: 'student_id',
        select: 'first_name last_name student_id'
    }
];

router.route('/')
    .get(factory.getAll(Submission, submissionPopOptions))
    .post(
        restrictTo('student'),
        submissionController.uploadSubmissionFile,
        submissionController.createSubmission
    );

/**
 * @swagger
 * /submissions/{id}:
 *   get:
 *     summary: Get a submission
 *     tags: [Submissions]
 *     responses:
 *       200:
 *         description: Submission details
 *   patch:
 *     summary: Update a submission
 *     tags: [Submissions]
 *     responses:
 *       200:
 *         description: Submission updated
 *   delete:
 *     summary: Delete a submission
 *     tags: [Submissions]
 *     responses:
 *       204:
 *         description: Submission deleted
 */
router.route('/:id')
    .get(factory.getOne(Submission))
    .patch(restrictTo('faculty', 'admin'), factory.updateOne(Submission))
    .delete(restrictTo('faculty', 'admin'), factory.deleteOne(Submission));

router.patch('/:id/status', restrictTo('faculty', 'admin'), submissionController.updateSubmissionStatus);

export default router;
