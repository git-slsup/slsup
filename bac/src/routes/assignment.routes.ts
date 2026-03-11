import express from 'express';
import { Assignment, Submission } from '../models/assignment.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Assignments
 *   description: Assignment management
 */

/**
 * @swagger
 * /assignments:
 *   get:
 *     summary: Get all assignments
 *     tags: [Assignments]
 *     responses:
 *       200:
 *         description: List of assignments
 *   post:
 *     summary: Create an assignment
 *     tags: [Assignments]
 *     responses:
 *       201:
 *         description: Assignment created
 */
router.route('/')
    .get(factory.getAll(Assignment))
    .post(restrictTo('faculty', 'admin'), factory.createOne(Assignment));

/**
 * @swagger
 * /assignments/{id}:
 *   get:
 *     summary: Get an assignment
 *     tags: [Assignments]
 *     responses:
 *       200:
 *         description: Assignment details
 *   patch:
 *     summary: Update an assignment
 *     tags: [Assignments]
 *     responses:
 *       200:
 *         description: Assignment updated
 *   delete:
 *     summary: Delete an assignment
 *     tags: [Assignments]
 *     responses:
 *       204:
 *         description: Assignment deleted
 */
router.route('/:id')
    .get(factory.getOne(Assignment))
    .patch(restrictTo('faculty', 'admin'), factory.updateOne(Assignment))
    .delete(restrictTo('faculty', 'admin'), factory.deleteOne(Assignment));

// Submissions sub-resource or separate? idk yet but ill modify this someday 
// /assignments/:assignmentId/submissions could be better but let's do simple basic CRUD first.

export default router;
