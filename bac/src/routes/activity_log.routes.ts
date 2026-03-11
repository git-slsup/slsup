import express from 'express';
import ActivityLog from '../models/activity_log.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Activity Logs
 *   description: Activity log management
 */

/**
 * @swagger
 * /activity-logs:
 *   get:
 *     summary: Get all activity logs
 *     tags: [Activity Logs]
 *     responses:
 *       200:
 *         description: List of activity logs
 *   post:
 *     summary: Create an activity log
 *     tags: [Activity Logs]
 *     responses:
 *       201:
 *         description: Activity log created
 */
router.route('/')
    .get(restrictTo('admin'), factory.getAll(ActivityLog))
    .post(restrictTo('admin'), factory.createOne(ActivityLog));

/**
 * @swagger
 * /activity-logs/{id}:
 *   get:
 *     summary: Get an activity log
 *     tags: [Activity Logs]
 *     responses:
 *       200:
 *         description: Activity log details
 *   delete:
 *     summary: Delete an activity log
 *     tags: [Activity Logs]
 *     responses:
 *       204:
 *         description: Activity log deleted
 */
router.route('/:id')
    .get(restrictTo('admin'), factory.getOne(ActivityLog))
    .delete(restrictTo('admin'), factory.deleteOne(ActivityLog));

export default router;
