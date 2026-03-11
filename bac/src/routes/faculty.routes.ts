import express from 'express';
import Faculty from '../models/faculty.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';
import * as facultyController from '../controllers/faculty.controller';


const router = express.Router();

router.use(protect);

router.get('/stats', facultyController.getFacultyStats);


/**
 * @swagger
 * tags:
 *   name: Faculty
 *   description: Faculty management
 */

/**
 * @swagger
 * /faculty:
 *   get:
 *     summary: Get all faculty
 *     tags: [Faculty]
 *     responses:
 *       200:
 *         description: List of faculty
 *   post:
 *     summary: Create a faculty member
 *     tags: [Faculty]
 *     responses:
 *       201:
 *         description: Faculty created
 */
router
    .route('/')
    .get(factory.getAll(Faculty))
    .post(restrictTo('admin', 'registrar'), factory.createOne(Faculty));

/**
 * @swagger
 * /faculty/{id}:
 *   get:
 *     summary: Get a faculty member
 *     tags: [Faculty]
 *     responses:
 *       200:
 *         description: Faculty details
 *   patch:
 *     summary: Update a faculty member
 *     tags: [Faculty]
 *     responses:
 *       200:
 *         description: Faculty updated
 *   delete:
 *     summary: Delete a faculty member
 *     tags: [Faculty]
 *     responses:
 *       204:
 *         description: Faculty deleted
 */
router
    .route('/:id')
    .get(factory.getOne(Faculty))
    .patch(restrictTo('admin', 'registrar'), factory.updateOne(Faculty))
    .delete(restrictTo('admin', 'registrar'), factory.deleteOne(Faculty));

export default router;
