import { Report, User } from '../models/index.js';

// @desc    Report user
// @route   POST /api/reports
// @access  Private
export const reportUser = async (req, res) => {
  try {
    const { reportedId, reason, description } = req.body;

    // Check if reported user exists
    const reportedUser = await User.findById(reportedId);

    if (!reportedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Cannot report yourself
    if (reportedId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot report yourself'
      });
    }

    // Check if already reported
    const existingReport = await Report.findOne({
      reporter: req.user._id,
      reported: reportedId,
      status: { $in: ['pending', 'reviewing'] }
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this user'
      });
    }

    // Create report
    const report = await Report.create({
      reporter: req.user._id,
      reported: reportedId,
      reason,
      description: description?.trim() || ''
    });

    await report.populate('reporter', 'name email');
    await report.populate('reported', 'name email');

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Report user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's reports
// @route   GET /api/reports/my
// @access  Private
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .populate('reported', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { reports }
    });
  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all reports (admin only)
// @route   GET /api/reports
// @access  Private/Admin
export const getAllReports = async (req, res) => {
  try {
    const { status } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) query.status = status;

    const reports = await Report.find(query)
      .populate('reporter', 'name email')
      .populate('reported', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        reports,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update report status (admin only)
// @route   PUT /api/reports/:id
// @access  Private/Admin
export const updateReport = async (req, res) => {
  try {
    const { status, action } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.status = status;
    report.action = action;
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();

    await report.save();

    // Take action on reported user if needed
    if (action === 'permanent_ban') {
      await User.findByIdAndDelete(report.reported);
    }

    await report.populate('reporter', 'name email');
    await report.populate('reported', 'name email');
    await report.populate('reviewedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get report statistics (admin only)
// @route   GET /api/reports/stats
// @access  Private/Admin
export const getReportStats = async (req, res) => {
  try {
    const stats = await Report.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const reasonStats = await Report.aggregate([
      {
        $group: {
          _id: '$reason',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });

    res.status(200).json({
      success: true,
      data: {
        total: totalReports,
        pending: pendingReports,
        byStatus: stats,
        byReason: reasonStats
      }
    });
  } catch (error) {
    console.error('Get report stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
