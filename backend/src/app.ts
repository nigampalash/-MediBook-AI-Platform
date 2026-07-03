import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import * as path from 'path';
import * as fs from 'fs';

// Import routers
import authRoutes from './routes/authRoutes';
import doctorRoutes from './routes/doctorRoutes';
import patientRoutes from './routes/patientRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import reportRoutes from './routes/reportRoutes';
import billingRoutes from './routes/billingRoutes';
import aiRoutes from './routes/aiRoutes';
import prescriptionRoutes from './routes/prescriptionRoutes';
import notificationRoutes from './routes/notificationRoutes';

// Import error handler
import { errorHandler } from './middleware/errorMiddleware';

const app = express();

// Ensure 'uploads' directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 1. Security Headers (Helmet)
app.use(helmet());

// 2. CORS configurations
app.use(cors({
  origin: '*', // Allow all origins for local testing, restrict in prod
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Logger Middleware (Morgan)
app.use(morgan('dev'));

// 4. Rate Limiting to prevent brute-force/abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// 5. JSON and URL Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 6. Serve static uploads folder
app.use('/uploads', express.static(uploadsDir));

// 7. Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/notifications', notificationRoutes);

// Base Health Check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
    databaseFallback: !require('./config/db').isConnectedToMongo,
  });
});

// 8. Global Error Handler Middleware
app.use(errorHandler);

export default app;
