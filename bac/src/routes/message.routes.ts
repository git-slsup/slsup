import express from 'express';
import { Message } from '../models/communication.model';
import * as factory from '../controllers/handlerFactory';
import { protect } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Message management
 */

/**
 * @swagger
 * /messages:
 *   get:
 *     summary: Get all messages
 *     tags: [Messages]
 *     responses:
 *       200:
 *         description: List of messages
 *   post:
 *     summary: Send a message
 *     tags: [Messages]
 *     responses:
 *       201:
 *         description: Message sent
 */
router.route('/')
    .get(factory.getAll(Message, [
        { path: 'sender_id', select: 'first_name last_name email role' },
        { path: 'receiver_id', select: 'first_name last_name email role' }
    ]))
    .post(factory.createOne(Message));

/**
 * @swagger
 * /messages/{id}:
 *   get:
 *     summary: Get a message
 *     tags: [Messages]
 *     responses:
 *       200:
 *         description: Message details
 *   patch:
 *     summary: Update a message
 *     tags: [Messages]
 *     responses:
 *       200:
 *         description: Message updated
 *   delete:
 *     summary: Delete a message
 *     tags: [Messages]
 *     responses:
 *       204:
 *         description: Message deleted
 */
router.route('/:id')
    .get(factory.getOne(Message))
    .patch(factory.updateOne(Message))
    .delete(factory.deleteOne(Message));

export default router;
