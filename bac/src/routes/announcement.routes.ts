import express from 'express';
import { Announcement } from '../models/communication.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Announcements
 *   description: Announcement management
 */

/**
 * @swagger
 * /announcements:
 *   get:
 *     summary: Get all announcements
 *     tags: [Announcements]
 *     responses:
 *       200:
 *         description: List of announcements
 *   post:
 *     summary: Create an announcement
 *     tags: [Announcements]
 *     responses:
 *       201:
 *         description: Announcement created
 */
router.route('/')
    .get(factory.getAll(Announcement))
    .post(restrictTo('admin', 'registrar', 'department_head', 'faculty', 'instructor'), factory.createOne(Announcement));

/**
 * @swagger
 * /announcements/{id}:
 *   get:
 *     summary: Get an announcement
 *     tags: [Announcements]
 *     responses:
 *       200:
 *         description: Announcement details
 *   patch:
 *     summary: Update an announcement
 *     tags: [Announcements]
 *     responses:
 *       200:
 *         description: Announcement updated
 *   delete:
 *     summary: Delete an announcement
 *     tags: [Announcements]
 *     responses:
 *       204:
 *         description: Announcement deleted
 */
router.route('/:id')
    .get(factory.getOne(Announcement))
    .patch(restrictTo('admin', 'registrar', 'department_head', 'faculty', 'instructor'), factory.updateOne(Announcement))
    .delete(restrictTo('admin', 'registrar', 'department_head', 'faculty', 'instructor'), factory.deleteOne(Announcement));

export default router;
