import { Room } from '../models/index.js';
import { v4 as uuidv4 } from 'uuid';

// @desc    Create private room
// @route   POST /api/rooms
// @access  Private
export const createRoom = async (req, res) => {
  try {
    const { name, maxParticipants, expiresIn, settings } = req.body;

    const roomId = uuidv4().slice(0, 8); // Short room ID

    const room = await Room.create({
      roomId,
      host: req.user._id,
      name: name || `Room ${roomId}`,
      maxParticipants: maxParticipants || 10,
      participants: [{ user: req.user._id }],
      expiresAt: expiresIn 
        ? new Date(Date.now() + expiresIn * 60 * 60 * 1000)
        : new Date(Date.now() + 24 * 60 * 60 * 1000),
      settings: settings || {}
    });

    await room.populate('host', 'name avatar');
    await room.populate('participants.user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:roomId
// @access  Private/Optional
export const getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId })
      .populate('host', 'name avatar')
      .populate('participants.user', 'name avatar');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (!room.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Room is no longer active'
      });
    }

    res.status(200).json({
      success: true,
      data: { room }
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Join room
// @route   POST /api/rooms/:roomId/join
// @access  Private
export const joinRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (!room.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Room is no longer active'
      });
    }

    // Check if already participant
    const isParticipant = room.participants.some(
      p => p.user.toString() === req.user._id.toString() && p.isActive
    );

    if (isParticipant) {
      return res.status(400).json({
        success: false,
        message: 'You are already in this room'
      });
    }

    // Check room capacity
    const activeParticipants = room.participants.filter(p => p.isActive).length;
    if (activeParticipants >= room.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: 'Room is full'
      });
    }

    // Add participant
    const existingParticipant = room.participants.find(
      p => p.user.toString() === req.user._id.toString()
    );

    if (existingParticipant) {
      existingParticipant.isActive = true;
      existingParticipant.joinedAt = new Date();
    } else {
      room.participants.push({ user: req.user._id });
    }

    await room.save();
    await room.populate('host', 'name avatar');
    await room.populate('participants.user', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Joined room successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Join room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Leave room
// @route   POST /api/rooms/:roomId/leave
// @access  Private
export const leaveRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Mark participant as inactive
    const participant = room.participants.find(
      p => p.user.toString() === req.user._id.toString()
    );

    if (participant) {
      participant.isActive = false;
    }

    // If host leaves, close the room
    if (room.host.toString() === req.user._id.toString()) {
      room.isActive = false;
    }

    await room.save();

    res.status(200).json({
      success: true,
      message: 'Left room successfully'
    });
  } catch (error) {
    console.error('Leave room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Close room (host only)
// @route   DELETE /api/rooms/:roomId
// @access  Private
export const closeRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Only host can close room
    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only host can close the room'
      });
    }

    room.isActive = false;
    await room.save();

    res.status(200).json({
      success: true,
      message: 'Room closed successfully'
    });
  } catch (error) {
    console.error('Close room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update room settings (host only)
// @route   PUT /api/rooms/:roomId/settings
// @access  Private
export const updateRoomSettings = async (req, res) => {
  try {
    const { settings } = req.body;

    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Only host can update settings
    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only host can update room settings'
      });
    }

    room.settings = { ...room.settings, ...settings };
    await room.save();

    res.status(200).json({
      success: true,
      message: 'Room settings updated',
      data: { settings: room.settings }
    });
  } catch (error) {
    console.error('Update room settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get active rooms
// @route   GET /api/rooms
// @access  Private
export const getActiveRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isActive: true })
      .populate('host', 'name avatar')
      .select('roomId name host maxParticipants participants createdAt')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: { rooms }
    });
  } catch (error) {
    console.error('Get active rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
