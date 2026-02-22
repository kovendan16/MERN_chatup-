import { Group, User, Message } from '../models/index.js';
import { v4 as uuidv4 } from 'uuid';
import { cloudinary } from '../middleware/upload.js';

// @desc    Create group
// @route   POST /api/groups
// @access  Private
export const createGroup = async (req, res) => {
  try {
    const { name, description, members = [], isPrivate } = req.body;

    // Create group
    const group = await Group.create({
      name: name.trim(),
      description: description?.trim() || '',
      creator: req.user._id,
      members: [
        { user: req.user._id, role: 'admin' },
        ...members.map(id => ({ user: id, role: 'member' }))
      ],
      isPrivate: isPrivate || false,
      inviteLink: uuidv4()
    });

    await group.populate('members.user', 'name email avatar status isOnline');
    await group.populate('creator', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: { group }
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's groups
// @route   GET /api/groups
// @access  Private
export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      'members.user': req.user._id
    })
      .populate('members.user', 'name email avatar status isOnline')
      .populate('creator', 'name email avatar')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      data: { groups }
    });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get group by ID
// @route   GET /api/groups/:id
// @access  Private
export const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members.user', 'name email avatar status isOnline lastSeen')
      .populate('creator', 'name email avatar');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is member
    const isMember = group.members.some(
      m => m.user._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group'
      });
    }

    res.status(200).json({
      success: true,
      data: { group }
    });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update group
// @route   PUT /api/groups/:id
// @access  Private
export const updateGroup = async (req, res) => {
  try {
    const { name, description, settings } = req.body;

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is admin
    const member = group.members.find(
      m => m.user.toString() === req.user._id.toString()
    );

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update group'
      });
    }

    // Update fields
    if (name) group.name = name.trim();
    if (description !== undefined) group.description = description.trim();
    if (settings) {
      group.settings = { ...group.settings, ...settings };
    }

    await group.save();
    await group.populate('members.user', 'name email avatar status isOnline');

    res.status(200).json({
      success: true,
      message: 'Group updated successfully',
      data: { group }
    });
  } catch (error) {
    console.error('Update group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Upload group avatar
// @route   PUT /api/groups/:id/avatar
// @access  Private
export const uploadGroupAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is admin
    const member = group.members.find(
      m => m.user.toString() === req.user._id.toString()
    );

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update group avatar'
      });
    }

    // Delete old avatar if exists
    if (group.avatar) {
      try {
        const publicId = group.avatar.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`text-me-up/group-avatars/${publicId}`);
      } catch (err) {
        console.error('Error deleting old avatar:', err);
      }
    }

    group.avatar = req.file.path;
    await group.save();

    res.status(200).json({
      success: true,
      message: 'Group avatar updated successfully',
      data: { avatar: group.avatar }
    });
  } catch (error) {
    console.error('Upload group avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete group
// @route   DELETE /api/groups/:id
// @access  Private
export const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is creator
    if (group.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only creator can delete group'
      });
    }

    // Delete group avatar from Cloudinary
    if (group.avatar) {
      try {
        const publicId = group.avatar.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`text-me-up/group-avatars/${publicId}`);
      } catch (err) {
        console.error('Error deleting group avatar:', err);
      }
    }

    // Delete all group messages
    await Message.deleteMany({ group: group._id });

    // Delete group
    await Group.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Group deleted successfully'
    });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add member to group
// @route   POST /api/groups/:id/members
// @access  Private
export const addMember = async (req, res) => {
  try {
    const { userId } = req.body;

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check permissions
    const member = group.members.find(
      m => m.user.toString() === req.user._id.toString()
    );

    if (group.settings.onlyAdminsCanAddMembers) {
      if (!member || member.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only admins can add members'
        });
      }
    }

    // Check if user is already member
    const alreadyMember = group.members.some(
      m => m.user.toString() === userId
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member'
      });
    }

    // Add member
    group.members.push({ user: userId, role: 'member' });
    await group.save();

    await group.populate('members.user', 'name email avatar status isOnline');

    res.status(200).json({
      success: true,
      message: 'Member added successfully',
      data: { group }
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Remove member from group
// @route   DELETE /api/groups/:id/members/:userId
// @access  Private
export const removeMember = async (req, res) => {
  try {
    const { userId } = req.params;

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check permissions - admin can remove anyone, users can remove themselves
    const member = group.members.find(
      m => m.user.toString() === req.user._id.toString()
    );

    const isSelf = req.user._id.toString() === userId;
    const isAdmin = member && member.role === 'admin';

    if (!isSelf && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove this member'
      });
    }

    // Cannot remove creator
    if (userId === group.creator.toString() && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Cannot remove group creator'
      });
    }

    // Remove member
    group.members = group.members.filter(
      m => m.user.toString() !== userId
    );
    await group.save();

    res.status(200).json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Change member role
// @route   PUT /api/groups/:id/members/:userId/role
// @access  Private
export const changeMemberRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Only admin can change roles
    const member = group.members.find(
      m => m.user.toString() === req.user._id.toString()
    );

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can change member roles'
      });
    }

    // Find target member
    const targetMember = group.members.find(
      m => m.user.toString() === userId
    );

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    targetMember.role = role;
    await group.save();

    res.status(200).json({
      success: true,
      message: 'Member role updated successfully'
    });
  } catch (error) {
    console.error('Change member role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Join group via invite link
// @route   POST /api/groups/join/:inviteLink
// @access  Private
export const joinGroup = async (req, res) => {
  try {
    const { inviteLink } = req.params;

    const group = await Group.findOne({ inviteLink });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Invalid invite link'
      });
    }

    // Check if already member
    const alreadyMember = group.members.some(
      m => m.user.toString() === req.user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group'
      });
    }

    // Add member
    group.members.push({ user: req.user._id, role: 'member' });
    await group.save();

    await group.populate('members.user', 'name email avatar status isOnline');

    res.status(200).json({
      success: true,
      message: 'Joined group successfully',
      data: { group }
    });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get group messages
// @route   GET /api/groups/:id/messages
// @access  Private
export const getGroupMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is member
    const isMember = group.members.some(
      m => m.user.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group'
      });
    }

    const messages = await Message.find({
      group: req.params.id,
      isDeleted: false
    })
      .populate('sender', 'name avatar')
      .populate({
        path: 'replyTo',
        populate: { path: 'sender', select: 'name avatar' }
      })
      .populate('reactions.user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({
      group: req.params.id,
      isDeleted: false
    });

    res.status(200).json({
      success: true,
      data: {
        messages: messages.reverse(),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get group messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search groups
// @route   GET /api/groups/search
// @access  Private
export const searchGroups = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const groups = await Group.find({
      name: { $regex: query, $options: 'i' },
      isPrivate: false
    })
      .populate('members.user', 'name avatar')
      .populate('creator', 'name avatar')
      .limit(20);

    res.status(200).json({
      success: true,
      data: { groups }
    });
  } catch (error) {
    console.error('Search groups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
