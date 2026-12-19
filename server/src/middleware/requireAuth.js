import jwt from 'jsonwebtoken';
import { catchAsync } from '../utils/catchAsync.js';

export const requireAuth = (secret, studentModel) =>
  catchAsync(async (req, res, next) => {
    const token = req.cookies?.trackwise_token;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Please log in to continue.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch {
      return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
    }

    const student = await studentModel.findById(payload.sub).select('+sessionVersion');
    if (!student || payload.sv !== student.sessionVersion) {
      return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
    }

    req.studentId = String(student._id);
    req.student = student;
    return next();
  });
