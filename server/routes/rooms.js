import express from 'express';
import {
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  closeRoom,
  updateRoomSettings,
  getActiveRooms
} from '../controllers/roomController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Public routes (with optional auth)
router.get('/', getActiveRooms);
router.get('/:roomId', optionalAuth, getRoom);

// Protected routes
router.use(protect);

router.post('/', createRoom);
router.post('/:roomId/join', joinRoom);
router.post('/:roomId/leave', leaveRoom);
router.delete('/:roomId', closeRoom);
router.put('/:roomId/settings', updateRoomSettings);

export default router;
