import express from 'express';
import {
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  searchUsers,
  getUserById,
  blockUser,
  unblockUser,
  getBlockedUsers,
  addContact,
  removeContact,
  deleteAccount,
  getAllUsers,
  suspendUser
} from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadAvatar as avatarUpload } from '../middleware/upload.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Profile routes
router.put('/profile', updateProfile);
router.put('/avatar', avatarUpload.single('avatar'), uploadAvatar);
router.delete('/avatar', deleteAvatar);

// User search and info
router.get('/search', searchUsers);
router.get('/blocked', getBlockedUsers);
router.get('/:id', getUserById);

// Block/Unblock
router.post('/block/:id', blockUser);
router.post('/unblock/:id', unblockUser);

// Contacts
router.post('/contacts/:id', addContact);
router.delete('/contacts/:id', removeContact);

// Account
router.delete('/account', deleteAccount);

// Admin routes
router.get('/', adminOnly, getAllUsers);
router.post('/suspend/:id', adminOnly, suspendUser);

export default router;
