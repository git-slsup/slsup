import express from 'express';
import { UserRole } from '../models/role.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

// Managing router.use(protect);

/**
 * @swagger
 * tags:
 *   name: User Roles
 *   description: User role management
 */

/**
 * @swagger
 * /user-roles:
 *   get:
 *     summary: Get all user roles
 *     tags: [User Roles]
 *     responses:
 *       200:
 *         description: List of user roles
 *   post:
 *     summary: Assign a user role
 *     tags: [User Roles]
 *     responses:
 *       201:
 *         description: User role assigned
 */
router.route('/')
    .get(restrictTo('admin'), factory.getAll(UserRole))
    .post(restrictTo('admin'), factory.createOne(UserRole));

/**
 * @swagger
 * /user-roles/{id}:
 *   get:
 *     summary: Get a user role assignment
 *     tags: [User Roles]
 *     responses:
 *       200:
 *         description: User role details
 *   delete:
 *     summary: Remove a user role
 *     tags: [User Roles]
 *     responses:
 *       204:
 *         description: User role removed
 */
router.route('/:id')
    .get(restrictTo('admin'), factory.getOne(UserRole))
    .delete(restrictTo('admin'), factory.deleteOne(UserRole));

export default router;
