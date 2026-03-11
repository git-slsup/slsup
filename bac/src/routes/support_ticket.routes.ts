import express from 'express';
import * as supportController from '../controllers/support.controller';
import { protect, restrictTo } from '../controllers/auth.controller';

const router = express.Router();
router.use(protect);

router.route('/')
    .get(restrictTo('admin', 'support_staff'), supportController.getAllTickets)
    .post(supportController.createSupportTicket);

router.route('/:id')
    .get(supportController.getTicket)
    .patch(restrictTo('admin', 'support_staff'), supportController.updateTicket)
    .delete(restrictTo('admin'), supportController.deleteTicket);

export default router;
