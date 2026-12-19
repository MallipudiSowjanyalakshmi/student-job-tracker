import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Student from '../models/Student.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookieName = 'trackwise_token';
const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);
const cookieOptions = (isProduction) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,
});

const publicStudent = (student) => ({
  id: String(student._id),
  name: student.name,
  email: student.email,
});

export const createAuthRouter = ({
  studentModel = Student,
  jwtSecret,
  isProduction = process.env.NODE_ENV === 'production',
}) => {
  if (typeof jwtSecret !== 'string' || Buffer.byteLength(jwtSecret) < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }

  const router = Router();
  const authenticate = requireAuth(jwtSecret, studentModel);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
  });

  router.post(
    '/register',
    authLimiter,
    catchAsync(async (req, res) => {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!name || name.length > 80) {
        throw new AppError('Enter your name (up to 80 characters).', 400);
      }
      if (email.length > 254 || !emailPattern.test(email)) {
        throw new AppError('Enter a valid email address.', 400);
      }
      if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new AppError('Password must be at least 8 characters and no more than 72 bytes.', 400);
      }

      const existingStudent = await studentModel.findOne({ email });
      if (existingStudent) {
        throw new AppError('An account with this email already exists.', 409);
      }

      const passwordHash = await bcrypt.hash(password, 12);
      let student;
      try {
        student = await studentModel.create({ name, email, passwordHash });
      } catch (error) {
        if (error?.code === 11000) {
          throw new AppError('An account with this email already exists.', 409);
        }
        throw error;
      }

      return res.status(201).json({
        success: true,
        message: 'Your account has been created. You can now log in.',
        student: publicStudent(student),
      });
    })
  );

  router.post(
    '/login',
    authLimiter,
    catchAsync(async (req, res) => {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!emailPattern.test(email) || email.length > 254 || !password) {
        throw new AppError('Enter a valid email address and password.', 400);
      }

      const student = await studentModel.findOne({ email }).select('+passwordHash +sessionVersion');
      const passwordHash = student?.passwordHash || dummyPasswordHash;
      const passwordMatches = await bcrypt.compare(password, passwordHash);
      if (!student || !passwordMatches) {
        throw new AppError('Email or password is incorrect.', 401);
      }

      const token = jwt.sign(
        { sv: student.sessionVersion },
        jwtSecret,
        { subject: String(student._id), expiresIn: '1d' }
      );
      res.cookie(cookieName, token, cookieOptions(isProduction));

      return res.json({
        success: true,
        message: 'Welcome back.',
        student: publicStudent(student),
      });
    })
  );

  router.get(
    '/me',
    authenticate,
    catchAsync(async (req, res) => {
      return res.json({ success: true, student: publicStudent(req.student) });
    })
  );

  router.post('/logout', authenticate, catchAsync(async (req, res) => {
    req.student.sessionVersion += 1;
    await req.student.save();
    const { maxAge, ...clearOptions } = cookieOptions(isProduction);
    res.clearCookie(cookieName, clearOptions);
    return res.json({ success: true, message: 'You have been logged out.' });
  }));

  return router;
};
