import { Request, Response, NextFunction } from 'express';
import { Model, Document } from 'mongoose';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

export const createOne = (Model: Model<any>) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.create(req.body);
        res.status(201).json({
            status: 'success',
            data: { data: doc },
        });
    });

export const getOne = (Model: Model<any>, popOptions?: any) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        let query = Model.findById(req.params.id);
        if (popOptions) query = query.populate(popOptions);
        const doc = await query;

        if (!doc) {
            return next(new AppError('No document found with that ID', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { data: doc },
        });
    });

export const getAll = (Model: Model<any>, popOptions?: any) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        // To allow for nested GET reviews on tour (hack)
        let filter = {};
        if (req.params.tourId) filter = { tour: req.params.tourId };

        // Basic filtering
        const queryObj: any = { ...req.query, ...filter };
        const excludedFields = ['page', 'sort', 'limit', 'fields'];
        excludedFields.forEach((el) => delete queryObj[el]);

        // Advanced filtering maybe later, for now just basic match
        let query = Model.find(queryObj);
        if (popOptions) {
            if (Array.isArray(popOptions)) {
                popOptions.forEach(opt => query = query.populate(opt));
            } else {
                query = query.populate(popOptions);
            }
        }

        const docs = await query;

        res.status(200).json({
            status: 'success',
            results: docs.length,
            data: { data: docs },
        });
    });

export const updateOne = (Model: Model<any>) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!doc) {
            return next(new AppError('No document found with that ID', 404));
        }

        res.status(200).json({
            status: 'success',
            data: { data: doc },
        });
    });

export const deleteOne = (Model: Model<any>) =>
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findByIdAndDelete(req.params.id);

        if (!doc) {
            return next(new AppError('No document found with that ID', 404));
        }

        res.status(204).json({
            status: 'success',
            data: null,
        });
    });
