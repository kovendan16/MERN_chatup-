import { Message, User, Group } from '../models/index.js';
import { cloudinary } from '../middleware/upload.js';

// @desc    Send message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { content, recipient, group, replyTo } = req.body;
    const sender = req.user._id;

    // Validate recipient or group
    if (!recipient && !group) {
      return res.status(400).json({
        success: false,
        message: 'Recipient or group is required'
      });
    }

    // Check if sender is blocked by recipient
    if (recipient) {
      const recipientUser = await User.findById(recipient);
      if (recipientUser?.blockedUsers?.includes(sender)) {
        return res.status(403).json({
          success: false,
          message: 'You cannot send messages to this user'
        });
      }

      // Check if recipient is blocked by sender
      const senderUser = await User.findById(sender);
      if (senderUser?.blockedUsers?.includes(recipient)) {
        return res.status(403).json({
          success: false,
          message: 'You have blocked this user'
        });
      }
    }

    // Check group membership
    if (group) {
      const groupDoc = await Group.findById(group);
      if (!groupDoc) {
        return res.status(404).json({
          success: false,
          message: 'Group not found'
        });
      }

      const isMember = groupDoc.members.some(
        m => m.user.toString() === sender.toString()
      );

      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this group'
        });
      }

      // Check if only admins can post
      if (groupDoc.settings.onlyAdminsCanPost) {
        const member = groupDoc.members.find(
          m => m.user.toString() === sender.toString()
        );
        if (member.role === 'member') {
          return res.status(403).json({
            success: false,
            message: 'Only admins can post in this group'
          });
        }
      }
    }

    // Create message
    const messageData = {
      sender,
      content: content?.trim() || '',
      messageType: 'text'
    };

    if (recipient) messageData.recipient = recipient;
    if (group) messageData.group = group;
    if (replyTo) messageData.replyTo = replyTo;

    // Handle file upload
    if (req.file) {
      messageData.fileUrl = req.file.path;
      messageData.fileName = req.file.originalname;
      messageData.fileSize = req.file.size;

      // Determine message type from mimetype
      if (req.file.mimetype.startsWith('image/')) {
        messageData.messageType = 'image';
      } else if (req.file.mimetype.startsWith('video/')) {
        messageData.messageType = 'video';
      } else if (req.file.mimetype.startsWith('audio/')) {
        messageData.messageType = 'audio';
      } else {
        messageData.messageType = 'file';
      }
    }

    const message = await Message.create(messageData);

    // Populate sender info
    await message.populate('sender', 'name avatar');
    if (replyTo) {
      await message.populate({
        path: 'replyTo',
        populate: { path: 'sender', select: 'name avatar' }
      });
    }

    // Update group's last message
    if (group) {
      await Group.findByIdAndUpdate(group, {
        lastMessage: message._id,
        lastMessageAt: new Date()
      });
    }

    res.status(201).json({
      success: true,
      data: { message }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get messages between users
// @route   GET /api/messages/:userId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: userId },
        { sender: userId, recipient: req.user._id }
      ],
      isDeleted: false
    })
      .populate('sender', 'name avatar')
      .populate('recipient', 'name avatar')
      .populate({
        path: 'replyTo',
        populate: { path: 'sender', select: 'name avatar' }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({
      $or: [
        { sender: req.user._id, recipient: userId },
        { sender: userId, recipient: req.user._id }
      ],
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
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Edit message
// @route   PUT /api/messages/:id
// @access  Private
export const editMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages'
      });
    }

    // Check if message is deleted
    if (message.isDeleted) {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit deleted message'
      });
    }

    // Update message
    message.content = content.trim();
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    await message.populate('sender', 'name avatar');

    res.status(200).json({
      success: true,
      data: { message }
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete message
// @route   DELETE /api/messages/:id
// @access  Private
export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }

    // Soft delete
    message.isDeleted = true;
    message.deletedAt = new Date();
    message.content = 'This message has been deleted';
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Add reaction to message
// @route   POST /api/messages/:id/reactions
// @access  Private
export const addReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user already reacted
    const existingReaction = message.reactions.find(
      r => r.user.toString() === req.user._id.toString()
    );

    if (existingReaction) {
      // Update existing reaction
      existingReaction.emoji = emoji;
    } else {
      // Add new reaction
      message.reactions.push({
        user: req.user._id,
        emoji
      });
    }

    await message.save();
    await message.populate('reactions.user', 'name avatar');

    res.status(200).json({
      success: true,
      data: { reactions: message.reactions }
    });
  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Remove reaction from message
// @route   DELETE /api/messages/:id/reactions
// @access  Private
export const removeReaction = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Remove user's reaction
    message.reactions = message.reactions.filter(
      r => r.user.toString() !== req.user._id.toString()
    );

    await message.save();

    res.status(200).json({
      success: true,
      data: { reactions: message.reactions }
    });
  } catch (error) {
    console.error('Remove reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Mark messages as read
// @route   POST /api/messages/read/:userId
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const { userId } = req.params;

    await Message.updateMany(
      {
        sender: userId,
        recipient: req.user._id,
        'readBy.user': { $ne: req.user._id }
      },
      {
        $push: {
          readBy: {
            user: req.user._id,
            readAt: new Date()
          }
        }
      }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search messages
// @route   GET /api/messages/search
// @access  Private
export const searchMessages = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const messages = await Message.find({
      $and: [
        {
          $or: [
            { sender: req.user._id },
            { recipient: req.user._id }
          ]
        },
        { content: { $regex: query, $options: 'i' } },
        { isDeleted: false }
      ]
    })
      .populate('sender', 'name avatar')
      .populate('recipient', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: { messages }
    });
  } catch (error) {
    console.error('Search messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread/count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const counts = await Message.aggregate([
      {
        $match: {
          recipient: req.user._id,
          'readBy.user': { $ne: req.user._id },
          isDeleted: false
        }
      },
      {
        $group: {
          _id: '$sender',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalUnread = counts.reduce((sum, item) => sum + item.count, 0);

    res.status(200).json({
      success: true,
      data: {
        total: totalUnread,
        byUser: counts
      }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
