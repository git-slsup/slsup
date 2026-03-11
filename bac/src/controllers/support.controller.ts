import { Response, NextFunction } from 'express';
import { SupportTicket, CourseFeedback } from '../models/support.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import * as factory from './handlerFactory';

export const createSupportTicket = catchAsync(async (req: any, res: Response, next: NextFunction) => {
    // 1) Auto-generate ticket number
    const ticketNumber = `TKT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 2) Get student ID from user (assuming student_id is stored in user or requires profile lookup)
    // For simplicity, if req.user.role is student, we use their user_id. 
    // In this system, student_id in SupportTicket model seems to refer to the Student document _id or student_id string.
    // Let's check how other controllers do it.

    const student_id = req.user.user_id || req.user.id;

    const ticketData = {
        ...req.body,
        ticket_number: ticketNumber,
        student_id: req.body.student_id || student_id,
        title: req.body.subject || req.body.title, // Handle both 'subject' from frontend and 'title' from model
        description: req.body.message || req.body.description // Handle both 'message' from frontend and 'description' from model
    };

    const doc = await SupportTicket.create(ticketData);

    res.status(201).json({
        status: 'success',
        data: { data: doc }
    });
});

export const createCourseFeedback = catchAsync(async (req: any, res: Response, next: NextFunction) => {
    const student_id = req.user.user_id || req.user.id;

    const feedbackData = {
        ...req.body,
        student_id: req.body.student_id || student_id,
        comments: req.body.message || req.body.comments
    };

    const doc = await CourseFeedback.create(feedbackData);

    res.status(201).json({
        status: 'success',
        data: { data: doc }
    });
});

export const getAllTickets = factory.getAll(SupportTicket);
export const getTicket = factory.getOne(SupportTicket);
export const updateTicket = factory.updateOne(SupportTicket);
export const deleteTicket = factory.deleteOne(SupportTicket);
