import express from 'express';
import {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  markAsRead,
  searchMessages,
  getUnreadCount
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';
import { sendMessageValidation } from '../middleware/validation.js';
import { uploadFile } from '../middleware/upload.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Message CRUD
router.post('/', uploadFile.single('file'), sendMessageValidation, sendMessage);
router.get('/unread/count', getUnreadCount);
router.get('/search', searchMessages);
router.get('/:userId', getMessages);
router.put('/:id', editMessage);
router.delete('/:id', deleteMessage);

// Reactions
router.post('/:id/reactions', addReaction);
router.delete('/:id/reactions', removeReaction);

// Read status
router.post('/read/:userId', markAsRead);

export default router;
