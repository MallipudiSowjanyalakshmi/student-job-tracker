import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { requireAuth } from './middleware/requireAuth.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createApplicationRouter } from './routes/applicationRoutes.js';
import Student from './models/Student.js';

const allowedClientOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:5174',
]);

export const createApp = ({
  studentModel = Student,
  applicationModel,
  jwtSecret = process.env.JWT_SECRET,
  isProduction = process.env.NODE_ENV === 'production',
} = {}) => {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        callback(null, !origin || allowedClientOrigins.has(origin));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
  });

  app.get('/', (req, res) => {
    res.json({ message: 'Student Job Application Tracker API' });
  });

  app.use(
    '/api/auth',
    createAuthRouter({ studentModel, jwtSecret, isProduction })
  );
  app.use(
    '/api/applications',
    createApplicationRouter({
      applicationModel,
      authenticate: requireAuth(jwtSecret, studentModel),
    })
  );
  app.use(errorHandler);

  return app;
};
