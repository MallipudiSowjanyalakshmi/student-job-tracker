import { Router } from 'express';
import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

const statuses = ['Applied', 'Interview', 'Selected', 'Rejected'];
const fields = ['company', 'role', 'location', 'applicationDate', 'salary', 'jobLink', 'status', 'notes'];
const emailDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseApplicationInput = (body, { partial = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Provide application details.', 400);
  }

  const input = {};
  for (const field of fields) {
    if (partial && !Object.hasOwn(body, field)) continue;
    if (!partial && !Object.hasOwn(body, field) && !['salary', 'jobLink', 'notes', 'status'].includes(field)) {
      throw new AppError(`${field} is required.`, 400);
    }

    const value = body[field];
    if (field === 'company' || field === 'role' || field === 'location') {
      const maxLength = field === 'company' || field === 'role' ? 120 : 120;
      if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
        throw new AppError(`${field} is required and must be 120 characters or fewer.`, 400);
      }
      input[field] = value.trim();
    } else if (field === 'applicationDate') {
      if (typeof value !== 'string' || !emailDatePattern.test(value)) {
        throw new AppError('Enter a valid application date.', 400);
      }
      const date = new Date(`${value}T00:00:00.000Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new AppError('Enter a valid application date.', 400);
      }
      input[field] = date;
    } else if (field === 'salary') {
      if (value === '' || value === null || value === undefined) {
        input[field] = null;
      } else {
        if (typeof value !== 'number' && typeof value !== 'string') {
          throw new AppError('Salary must be a non-negative number.', 400);
        }
        const salary = typeof value === 'number' ? value : Number(value);
        if (!Number.isFinite(salary) || salary < 0) {
          throw new AppError('Salary must be a non-negative number.', 400);
        }
        input[field] = salary;
      }
    } else if (field === 'jobLink') {
      const jobLink = value == null ? '' : value;
      if (typeof jobLink !== 'string' || jobLink.length > 2048) {
        throw new AppError('Job link must be 2048 characters or fewer.', 400);
      }
      if (jobLink.trim()) {
        let url;
        try {
          url = new URL(jobLink.trim());
        } catch {
          throw new AppError('Enter a valid job link using http or https.', 400);
        }
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new AppError('Enter a valid job link using http or https.', 400);
        }
        input[field] = url.toString();
      } else {
        input[field] = '';
      }
    } else if (field === 'status') {
      const status = value === undefined && !partial ? 'Applied' : value;
      if (typeof status !== 'string' || !statuses.includes(status)) {
        throw new AppError(`Status must be one of: ${statuses.join(', ')}.`, 400);
      }
      input[field] = status;
    } else if (field === 'notes') {
      const notes = value == null ? '' : value;
      if (typeof notes !== 'string' || notes.length > 3000) {
        throw new AppError('Notes must be 3000 characters or fewer.', 400);
      }
      input[field] = notes.trim();
    }
  }

  if (partial && Object.keys(input).length === 0) {
    throw new AppError('Provide at least one application field to update.', 400);
  }
  return input;
};

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export const createApplicationRouter = ({
  applicationModel = JobApplication,
  authenticate,
}) => {
  if (typeof authenticate !== 'function') {
    throw new Error('Application routes require authentication middleware.');
  }

  const router = Router();
  router.use(authenticate);

  router.get(
    '/stats',
    catchAsync(async (req, res) => {
      const student = req.studentId;
      const [total, interviews, selected, rejected] = await Promise.all([
        applicationModel.countDocuments({ student }),
        applicationModel.countDocuments({ student, status: 'Interview' }),
        applicationModel.countDocuments({ student, status: 'Selected' }),
        applicationModel.countDocuments({ student, status: 'Rejected' }),
      ]);
      return res.json({
        success: true,
        stats: { total, interviews, selected, rejected },
      });
    })
  );

  router
    .route('/')
    .post(
      catchAsync(async (req, res) => {
        const application = await applicationModel.create({
          ...parseApplicationInput(req.body),
          student: req.studentId,
        });
        return res.status(201).json({
          success: true,
          message: 'Application added.',
          application,
        });
      })
    )
    .get(
      catchAsync(async (req, res) => {
        const query = { student: req.studentId };
        const status = req.query.status;
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

        if (status && status !== 'All') {
          if (!statuses.includes(status)) {
            throw new AppError(`Status must be one of: All, ${statuses.join(', ')}.`, 400);
          }
          query.status = status;
        }
        if (search) {
          const matcher = new RegExp(escapeRegex(search.slice(0, 100)), 'i');
          query.$or = [{ company: matcher }, { role: matcher }];
        }

        const applications = await applicationModel
          .find(query)
          .sort({ applicationDate: -1, createdAt: -1 });
        return res.json({ success: true, applications });
      })
    );

  router
    .route('/:id')
    .get(
      catchAsync(async (req, res) => {
        if (!validId(req.params.id)) throw new AppError('Application not found.', 404);
        const application = await applicationModel.findOne({
          _id: req.params.id,
          student: req.studentId,
        });
        if (!application) throw new AppError('Application not found.', 404);
        return res.json({ success: true, application });
      })
    )
    .patch(
      catchAsync(async (req, res) => {
        if (!validId(req.params.id)) throw new AppError('Application not found.', 404);
        const updates = parseApplicationInput(req.body, { partial: true });
        const application = await applicationModel.findOneAndUpdate(
          { _id: req.params.id, student: req.studentId },
          { $set: updates },
          { new: true, runValidators: true }
        );
        if (!application) throw new AppError('Application not found.', 404);
        return res.json({ success: true, message: 'Application updated.', application });
      })
    )
    .delete(
      catchAsync(async (req, res) => {
        if (!validId(req.params.id)) throw new AppError('Application not found.', 404);
        const application = await applicationModel.findOneAndDelete({
          _id: req.params.id,
          student: req.studentId,
        });
        if (!application) throw new AppError('Application not found.', 404);
        return res.json({ success: true, message: 'Application deleted.' });
      })
    );

  return router;
};
