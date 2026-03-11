import express from 'express';
import Schedule from '../models/schedule.model';
import * as factory from '../controllers/handlerFactory';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

router.route('/')
    .get(factory.getAll(Schedule))
    .post(restrictTo('admin', 'registrar', 'department_head'), factory.createOne(Schedule));

router.route('/:id')
    .get(factory.getOne(Schedule))
    .patch(restrictTo('admin', 'registrar', 'department_head'), factory.updateOne(Schedule))
    .delete(restrictTo('admin', 'registrar', 'department_head'), factory.deleteOne(Schedule));

export default router;
