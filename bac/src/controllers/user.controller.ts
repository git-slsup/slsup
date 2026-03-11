import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

import User from '../models/user.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

// Import models we need for stats
import Student from '../models/student.model';
import Faculty from '../models/faculty.model';

export const getAllUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const users = await User.find();
    res.status(200).json({
        status: 'success',
        results: users.length,
        data: { data: users },
    });
});

export const getSystemStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const stats = {
        users: await User.countDocuments(),
        students: await Student.countDocuments(),
        faculty: await Faculty.countDocuments(),
        recentUsers: await User.find().sort({ createdAt: -1 }).limit(5),
        system: {
            dbStatus: mongoose.connection.readyState === 1 ? 'Operational' : 'Degraded',
            latency: '24ms',
            uptime: process.uptime(),
            lastBackup: new Date().toISOString() // Mocking for now, but better than hardcoded in UI
        }
    };

    res.status(200).json({
        status: 'success',
        data: stats
    });
});

export const createUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const newUser = await User.create(req.body);
    res.status(201).json({
        status: 'success',
        data: { user: newUser },
    });
});

export const getUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }
    res.status(200).json({
        status: 'success',
        data: { user },
    });
});

// Middleware to set params.id from authenticatd user
export const getMe = (req: Request | any, res: Response, next: NextFunction) => {
    req.params.id = req.user.id;
    next();
};

const filterObj = (obj: any, ...allowedFields: string[]) => {
    const newObj: any = {};
    Object.keys(obj).forEach((el) => {
        if (allowedFields.includes(el)) newObj[el] = obj[el];
    });
    return newObj;
};

export const updateMe = catchAsync(async (req: Request | any, res: Response, next: NextFunction) => {
    // 1) Create error if user POSTs password data
    if (req.body.password || req.body.passwordConfirm) {
        return next(
            new AppError(
                'This route is not for password updates. Please use /updateMyPassword.',
                400
            )
        );
    }

    // 2) Filtered out unwanted fields names that are not allowed to be updated
    const filteredBody = filterObj(req.body, 'first_name', 'last_name', 'email', 'phone', 'photo_url');

    // 3) Update user document
    const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        status: 'success',
        data: {
            user: updatedUser,
        },
    });
});

export const deleteMe = catchAsync(async (req: Request | any, res: Response, next: NextFunction) => {
    await User.findByIdAndUpdate(req.user.id, { status: 'inactive' });

    res.status(204).json({
        status: 'success',
        data: null,
    });
});
