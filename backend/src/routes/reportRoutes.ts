import { Router } from 'express';
import * as multer from 'multer';
import * as path from 'path';
import { getReports, uploadReport, generateReportSummary } from '../controllers/reportController';
import { authenticateJWT } from '../middleware/authMiddleware';

// Setup multer disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer.default({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const router = Router();

router.get('/', authenticateJWT, getReports);
router.post('/', authenticateJWT, upload.single('file'), uploadReport);
router.post('/:id/summary', authenticateJWT, generateReportSummary);

export default router;
