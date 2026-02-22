import express from 'express';
import {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  uploadGroupAvatar,
  deleteGroup,
  addMember,
  removeMember,
  changeMemberRole,
  joinGroup,
  getGroupMessages,
  searchGroups
} from '../controllers/groupController.js';
import { protect } from '../middleware/auth.js';
import { createGroupValidation } from '../middleware/validation.js';
import { uploadGroupAvatar as groupAvatarUpload } from '../middleware/upload.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Group CRUD
router.post('/', createGroupValidation, createGroup);
router.get('/', getGroups);
router.get('/search', searchGroups);
router.get('/:id', getGroupById);
router.put('/:id', updateGroup);
router.put('/:id/avatar', groupAvatarUpload.single('avatar'), uploadGroupAvatar);
router.delete('/:id', deleteGroup);

// Members
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);
router.put('/:id/members/:userId/role', changeMemberRole);

// Join via invite link
router.post('/join/:inviteLink', joinGroup);

// Messages
router.get('/:id/messages', getGroupMessages);

export default router;
