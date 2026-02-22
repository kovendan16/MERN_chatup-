import express from 'express';
import {
  createCall,
  updateCall,
  getCallHistory,
  getMissedCalls,
  deleteCall
} from '../controllers/callController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/', createCall);
router.get('/', getCallHistory);
router.get('/missed', getMissedCalls);
router.put('/:id', updateCall);
router.delete('/:id', deleteCall);

export default router;
