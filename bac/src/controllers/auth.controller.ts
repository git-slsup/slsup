import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import { env } from '../config/env';
import User, { IUser } from '../models/user.model';
import { UserRole, Role } from '../models/role.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';

const signToken = (id: string) => {
    return jwt.sign({ id }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as any,
    });
};

const createSendToken = (user: IUser, statusCode: number, res: Response) => {
    logger.info(`Signing token for user_id: ${user.user_id}`);
    const token = signToken(user.user_id);

    // Hide password details
    user.password_hash = undefined as any;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {
            user,
        },
    });
};

import Student from '../models/student.model';
import Faculty from '../models/faculty.model';

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const {
        role,
        first_name,
        last_name,
        email,
        password,
        // Student specific
        student_course,
        student_year_level,
        // Faculty specific
        faculty_department,
        faculty_title
    } = req.body;

    // 1. Determine Role ID
    let roleId = '';
    if (role === 'student') roleId = 'R-001';
    else if (role === 'instructor') roleId = 'R-002';
    else return next(new AppError('Invalid role specified', 400));

    // 2. Create User
    const user_id = `U-${Date.now()}`; // Simple ID generation

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return next(new AppError('Email already in use', 400));

    const newUser = await User.create({
        user_id,
        first_name,
        last_name,
        email,
        password_hash: password,
        role: role === 'instructor' ? 'faculty' : (role as any), // Map frontend 'instructor' to backend 'faculty'
        status: 'active'
    });

    try {
        // 3. Assign Role
        await UserRole.create({
            user_id,
            role_id: roleId,
            effective_date: new Date()
        });

        // 4. Create Profile
        if (role === 'student') {
            await Student.create({
                user_id,
                course_name: student_course,
                year_level: student_year_level,
                enrollment_status: 'enrolled',
                date_of_birth: new Date(), // Default for now, should be in form
                gender: 'Other', // Default
                nationality: 'Filipino' // Default
            });
        } else if (role === 'instructor') {
            await Faculty.create({
                user_id,
                department: faculty_department,
                title: faculty_title
            });
        }
    } catch (error) {
        // Rollback user creation if profile/role fails (basic manual rollback)
        await User.deleteOne({ user_id });
        return next(new AppError('Registration failed during profile creation', 500));
    }

    createSendToken(newUser, 201, res);
});

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Please provide email and password', 400));
    }

    // Check for user and select password hash explicitly
    const user = await User.findOne({ email }).select('+password_hash');

    if (!user || !(await user.correctPassword(password))) {
        return next(new AppError('Incorrect email or password', 401));
    }

    // Normalize role names and add common aliases
    const roleNames = new Set<string>();

    // Add primary role from User document
    if (user.role) {
        const primary = user.role.toLowerCase();
        roleNames.add(primary);
        if (primary === 'faculty') roleNames.add('instructor');
        if (primary === 'admin') roleNames.add('administrator');
    }

    // Fetch Roles from UserRole table for backward compatibility/multi-role support
    const userRoles = await UserRole.find({ user_id: user.user_id });
    const roleIds = userRoles.map(ur => ur.role_id);
    const rolesDocs = await Role.find({ role_id: { $in: roleIds } });

    rolesDocs.forEach(r => {
        const name = r.role_name.toLowerCase();
        roleNames.add(name);

        // Add common aliases
        if (name === 'administrator') roleNames.add('admin');
        if (name === 'faculty') roleNames.add('instructor');
        if (name === 'student') roleNames.add('student');

        // Handle spaces
        if (name.includes(' ')) {
            roleNames.add(name.replace(/ /g, '_'));
        }
    });

    const finalRoles = Array.from(roleNames);

    // Add roles to the user object (converted to plain object)
    const userData = user.toObject();
    (userData as any).roles = finalRoles;
    if (finalRoles.length > 0) {
        // Preferred role order for single .role property
        if (finalRoles.includes('admin')) (userData as any).role = 'admin';
        else if (finalRoles.includes('faculty')) (userData as any).role = 'faculty';
        else (userData as any).role = finalRoles[0];
    }

    createSendToken(userData as any, 200, res);
});

export const protect = catchAsync(async (req: Request | any, res: Response, next: NextFunction) => {
    // 1) Getting token and check of it's there
    let token;
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(
            new AppError('You are not logged in! Please log in to get access.', 401)
        );
    }

    // 2) Verification token
    // Using simple verify call wrapped in promise or just try/catch if promisify is acting up with overloads
    try {
        const decoded: any = jwt.verify(token, env.JWT_SECRET);

        // 3) Check if user still exists
        const currentUser = await User.findOne({ user_id: decoded.id });
        if (!currentUser) {
            return next(
                new AppError(
                    'The user belonging to this token does no longer exist.',
                    401
                )
            );
        }

        // 4) Check if user changed password after the token was issued (skipped for now)
        // if (currentUser.changedPasswordAfter(decoded.iat)) {
        //   return next(
        //     new AppError('User recently changed password! Please log in again.', 401)
        //   );
        // }

        // GRANT ACCESS TO PROTECTED ROUTE
        req.user = currentUser;
        next();
    } catch (err: any) {
        // PERMANENT DEBUG LOGGING
        const fs = require('fs');
        const path = require('path');
        const logPath = path.join(__dirname, '../../logs/auth_debug.log');
        const logMsg = `[${new Date().toISOString()}] 401 Error: ${err.message}. Token: ${token ? 'Present' : 'Missing'}\n`;
        fs.appendFileSync(logPath, logMsg);

        return next(new AppError('Invalid token. Please log in again.', 401));
    }
});

export const updatePassword = catchAsync(async (req: Request | any, res: Response, next: NextFunction) => {
    // 1) Get user from collection
    const user = await User.findById(req.user.id).select('+password_hash');

    if (!user) {
        return next(new AppError('User not found', 404));
    }

    // 2) Check if POSTed current password is correct
    if (!(await user.correctPassword(req.body.passwordCurrent))) {
        return next(new AppError('Your current password is wrong', 401));
    }

    // 3) If so, update password
    user.password_hash = req.body.password;
    await user.save();

    // 4) Log user in, send JWT
    createSendToken(user, 200, res);
});

export const restrictTo = (...roles: string[]) => {
    return catchAsync(async (req: any, res: Response, next: NextFunction) => {
        // Find user roles from UserRole table
        const userRoles = await UserRole.find({ user_id: req.user.user_id });

        // We need to map role_ids to role_names because the arguments are names (e.g. 'admin')
        const roleIds = userRoles.map(ur => ur.role_id);
        const rolesDocs = await Role.find({ role_id: { $in: roleIds } });

        // Normalize requested roles
        const allowedRoles = roles.map(r => r.toLowerCase());

        // Roles from Granular Table
        const userRoleNames = rolesDocs.map(r => r.role_name.toLowerCase());

        // Primary Role from User document
        const primaryRole = req.user.role ? req.user.role.toLowerCase() : '';

        // Combine all roles
        const allUserRoles = new Set([...userRoleNames, primaryRole]);

        // Add common aliases for robust checking
        if (allUserRoles.has('faculty')) allUserRoles.add('instructor');
        if (allUserRoles.has('instructor')) allUserRoles.add('faculty');
        if (allUserRoles.has('admin')) allUserRoles.add('administrator');
        if (allUserRoles.has('administrator')) allUserRoles.add('admin');

        // Check if any user role is in allowed roles
        const hasPermission = Array.from(allUserRoles).some(r => {
            const normalized = r.toLowerCase();
            const snakeCase = normalized.replace(/ /g, '_');
            return allowedRoles.includes(normalized) || allowedRoles.includes(snakeCase);
        });

        if (!hasPermission) {
            return next(
                new AppError('You do not have permission to perform this action', 403)
            );
        }

        next();
    });
};
