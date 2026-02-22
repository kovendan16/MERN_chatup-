import { User } from '../models/index.js';
import { cloudinary } from '../middleware/upload.js';

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, status } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (status !== undefined) updateData.status = status.trim();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Upload avatar
// @route   PUT /api/users/avatar
// @access  Private
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const user = await User.findById(req.user._id);

    // Delete old avatar if exists
    if (user.avatar) {
      try {
        const publicId = user.avatar.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`text-me-up/avatars/${publicId}`);
      } catch (err) {
        console.error('Error deleting old avatar:', err);
      }
    }

    // Update user with new avatar
    user.avatar = req.file.path;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete avatar
// @route   DELETE /api/users/avatar
// @access  Private
export const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.avatar) {
      return res.status(400).json({
        success: false,
        message: 'No avatar to delete'
      });
    }

    // Delete from Cloudinary
    try {
      const publicId = user.avatar.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`text-me-up/avatars/${publicId}`);
    } catch (err) {
      console.error('Error deleting avatar:', err);
    }

    user.avatar = '';
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar deleted successfully'
    });
  } catch (error) {
    console.error('Delete avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
export const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const users = await User.find({
      $and: [
        {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } }
          ]
        },
        { _id: { $ne: req.user._id } },
        { isVerified: true }
      ]
    })
      .select('name email avatar status isOnline lastSeen')
      .limit(20);

    res.status(200).json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email avatar status isOnline lastSeen createdAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Block user
// @route   POST /api/users/block/:id
// @access  Private
export const blockUser = async (req, res) => {
  try {
    const userToBlock = await User.findById(req.params.id);

    if (!userToBlock) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (userToBlock._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself'
      });
    }

    const user = await User.findById(req.user._id);

    // Check if already blocked
    if (user.blockedUsers.includes(userToBlock._id)) {
      return res.status(400).json({
        success: false,
        message: 'User is already blocked'
      });
    }

    user.blockedUsers.push(userToBlock._id);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User blocked successfully'
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Unblock user
// @route   POST /api/users/unblock/:id
// @access  Private
export const unblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.blockedUsers.includes(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'User is not blocked'
      });
    }

    user.blockedUsers = user.blockedUsers.filter(
      id => id.toString() !== req.params.id
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User unblocked successfully'
    });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get blocked users
// @route   GET /api/users/blocked
// @access  Private
export const getBlockedUsers = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('blockedUsers', 'name email avatar status');

    res.status(200).json({
      success: true,
      data: { blockedUsers: user.blockedUsers }
    });
  } catch (error) {
    console.error('Get blocked users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add contact
// @route   POST /api/users/contacts/:id
// @access  Private
export const addContact = async (req, res) => {
  try {
    const contactUser = await User.findById(req.params.id);

    if (!contactUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (contactUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot add yourself as a contact'
      });
    }

    const user = await User.findById(req.user._id);

    // Check if already in contacts
    const alreadyContact = user.contacts.find(
      c => c.user.toString() === req.params.id
    );

    if (alreadyContact) {
      return res.status(400).json({
        success: false,
        message: 'User is already in your contacts'
      });
    }

    user.contacts.push({ user: req.params.id });
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Contact added successfully'
    });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Remove contact
// @route   DELETE /api/users/contacts/:id
// @access  Private
export const removeContact = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.contacts = user.contacts.filter(
      c => c.user.toString() !== req.params.id
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Contact removed successfully'
    });
  } catch (error) {
    console.error('Remove contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete account
// @route   DELETE /api/users/account
// @access  Private
export const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    // Verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Delete avatar from Cloudinary if exists
    if (user.avatar) {
      try {
        const publicId = user.avatar.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`text-me-up/avatars/${publicId}`);
      } catch (err) {
        console.error('Error deleting avatar:', err);
      }
    }

    // Delete user
    await User.findByIdAndDelete(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password -verificationToken -resetToken -resetTokenExpire')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Suspend user (admin only)
// @route   POST /api/users/suspend/:id
// @access  Private/Admin
export const suspendUser = async (req, res) => {
  try {
    const { action } = req.body; // 'warn', 'temporary_ban', 'permanent_ban'

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot suspend an admin'
      });
    }

    // Update user status based on action
    if (action === 'permanent_ban') {
      await User.findByIdAndDelete(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'User has been permanently banned'
      });
    }

    res.status(200).json({
      success: true,
      message: `User has been ${action === 'temporary_ban' ? 'temporarily banned' : 'warned'}`
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
