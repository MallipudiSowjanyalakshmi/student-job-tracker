import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Simple home route
app.get('/', (req, res) => {
  res.json({ message: 'Student Job Application Tracker API' });
});

// Import routes (to be added in later phases)
// import authRoutes from './routes/authRoutes.js';
// import applicationRoutes from './routes/applicationRoutes.js';

// app.use('/api/auth', authRoutes);
// app.use('/api/applications', applicationRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
