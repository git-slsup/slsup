import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { Submission } from '../models/assignment.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';
import { uploadToCloudinary } from '../services/cloudinary.service';

// Configure multer for memory storage
const multerStorage = multer.memoryStorage();

const multerFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Accept common document and image formats
    const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif'
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError('Invalid file type. Please upload PDF, Word, Text, or images.', 400) as any, false);
    }
};

const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter
});

export const uploadSubmissionFile = upload.single('file');

export const createSubmission = catchAsync(async (req: any, res: Response, next: NextFunction) => {
    // 1) Verify file exists
    if (!req.file) {
        return next(new AppError('Please upload a file for your submission.', 400));
    }

    // 2) Verify assignment_id exists in body
    const { assignment_id } = req.body;
    if (!assignment_id) {
        return next(new AppError('Assignment ID is required.', 400));
    }

    // 3) Upload to Cloudinary
    let uploadResult;
    try {
        const folder = `submissions/${assignment_id}`;
        uploadResult = await uploadToCloudinary(req.file.buffer, folder, req.file.originalname);
    } catch (err) {
        logger.error(`Cloudinary upload error: ${err}`);
        return next(new AppError('Failed to upload file to Cloudinary.', 500));
    }

    // 4) Create or Update submission record
    try {
        const student_id = req.user.user_id || req.user.id;

        const submissionData = {
            assignment_id,
            student_id,
            file_url: uploadResult.secure_url,
            file_name: req.file.originalname,
            public_id: uploadResult.public_id,
            status: 'pending', // Reset to pending on resubmit
            submitted_at: new Date()
        };

        const submission = await Submission.findOneAndUpdate(
            { assignment_id, student_id },
            submissionData,
            { new: true, upsert: true, runValidators: true }
        );

        res.status(201).json({
            status: 'success',
            data: {
                submission
            }
        });
    } catch (error: any) {
        logger.error(`Submission error: ${error}`);
        return next(new AppError('Error creating submission', 500));
    }
});

export const updateSubmissionStatus = catchAsync(async (req: any, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { status, score } = req.body;

    // 1) Find submission
    const submission = await Submission.findById(id);
    if (!submission) {
        return next(new AppError('No submission found with that ID', 404));
    }

    // 2) Update fields
    if (status) submission.status = status;
    if (score !== undefined) submission.score = score;
    submission.graded_at = new Date();

    await submission.save();

    res.status(200).json({
        status: 'success',
        data: {
            submission
        }
    });
});
