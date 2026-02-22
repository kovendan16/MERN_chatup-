import express from 'express';
import {
  reportUser,
  getMyReports,
  getAllReports,
  updateReport,
  getReportStats
} from '../controllers/reportController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { reportValidation } from '../middleware/validation.js';

const router = express.Router();

// Protected routes
router.use(protect);

// User routes
router.post('/', reportValidation, reportUser);
router.get('/my', getMyReports);

// Admin routes
router.get('/', adminOnly, getAllReports);
router.get('/stats', adminOnly, getReportStats);
router.put('/:id', adminOnly, updateReport);

export default router;
