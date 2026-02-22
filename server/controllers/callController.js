import { Call, User } from '../models/index.js';

// @desc    Create call record
// @route   POST /api/calls
// @access  Private
export const createCall = async (req, res) => {
  try {
    const { recipient, callType, isGroupCall, group } = req.body;

    const call = await Call.create({
      caller: req.user._id,
      recipient,
      callType,
      isGroupCall: isGroupCall || false,
      group: group || null,
      status: 'ongoing'
    });

    await call.populate('caller', 'name avatar');
    await call.populate('recipient', 'name avatar');

    res.status(201).json({
      success: true,
      data: { call }
    });
  } catch (error) {
    console.error('Create call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update call status
// @route   PUT /api/calls/:id
// @access  Private
export const updateCall = async (req, res) => {
  try {
    const { status, duration } = req.body;

    const call = await Call.findById(req.params.id);

    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // Check if user is part of the call
    if (
      call.caller.toString() !== req.user._id.toString() &&
      call.recipient.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    call.status = status;
    if (duration) call.duration = duration;
    if (status === 'completed' || status === 'rejected' || status === 'missed') {
      call.endedAt = new Date();
    }

    await call.save();

    res.status(200).json({
      success: true,
      data: { call }
    });
  } catch (error) {
    console.error('Update call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get call history
// @route   GET /api/calls
// @access  Private
export const getCallHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const calls = await Call.find({
      $or: [
        { caller: req.user._id },
        { recipient: req.user._id }
      ]
    })
      .populate('caller', 'name avatar')
      .populate('recipient', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Call.countDocuments({
      $or: [
        { caller: req.user._id },
        { recipient: req.user._id }
      ]
    });

    res.status(200).json({
      success: true,
      data: {
        calls,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get missed calls
// @route   GET /api/calls/missed
// @access  Private
export const getMissedCalls = async (req, res) => {
  try {
    const calls = await Call.find({
      recipient: req.user._id,
      status: 'missed'
    })
      .populate('caller', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { calls }
    });
  } catch (error) {
    console.error('Get missed calls error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete call record
// @route   DELETE /api/calls/:id
// @access  Private
export const deleteCall = async (req, res) => {
  try {
    const call = await Call.findById(req.params.id);

    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // Check if user is part of the call
    if (
      call.caller.toString() !== req.user._id.toString() &&
      call.recipient.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await Call.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Call record deleted'
    });
  } catch (error) {
    console.error('Delete call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
