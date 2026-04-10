const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Activity = require('../models/Activity');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/activities
router.get('/', protect, async (req, res) => {
  try {
    const { category, startDate, endDate, limit = 50 } = req.query;
    const filter = { user: req.user._id };

    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.loggedAt = {};
      if (startDate) filter.loggedAt.$gte = new Date(startDate);
      if (endDate) filter.loggedAt.$lte = new Date(endDate);
    }

    const activities = await Activity.find(filter)
      .sort({ loggedAt: -1 })
      .limit(parseInt(limit));

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch activities' });
  }
});

// @route   POST /api/activities
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Activity name is required'),
    body('category').isIn(['transport', 'food', 'energy', 'shopping', 'waste']),
    body('co2Amount').isFloat({ min: 0 }).withMessage('CO2 amount must be positive'),
    body('quantity').optional().isFloat({ min: 0.1 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const activity = await Activity.create({
        ...req.body,
        user: req.user._id,
      });

      // Update streak
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const user = await User.findById(req.user._id);
      const lastLog = user.lastLogDate ? new Date(user.lastLogDate) : null;

      if (lastLog) {
        lastLog.setHours(0, 0, 0, 0);
        const diffDays = Math.round((today - lastLog) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          user.streak += 1;
        } else if (diffDays > 1) {
          user.streak = 1;
        }
      } else {
        user.streak = 1;
      }
      user.lastLogDate = new Date();
      await user.save();

      res.status(201).json(activity);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Failed to log activity' });
    }
  }
);

// @route   DELETE /api/activities/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    await activity.deleteOne();
    res.json({ message: 'Activity removed' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete activity' });
  }
});

// @route   GET /api/activities/summary
router.get('/summary', protect, async (req, res) => {
  try {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 7);
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Category breakdown for current week
    const weeklyBreakdown = await Activity.aggregate([
      {
        $match: {
          user: req.user._id,
          loggedAt: { $gte: weekStart },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: { $multiply: ['$co2Amount', '$quantity'] } },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Total all-time
    const allTimeTotal = await Activity.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$co2Amount', '$quantity'] } },
        },
      },
    ]);

    // Monthly total
    const monthlyTotal = await Activity.aggregate([
      {
        $match: {
          user: req.user._id,
          loggedAt: { $gte: monthStart },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$co2Amount', '$quantity'] } },
        },
      },
    ]);

    // Daily breakdown for past 7 days
    const dailyBreakdown = await Activity.aggregate([
      {
        $match: {
          user: req.user._id,
          loggedAt: { $gte: weekStart },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$loggedAt' },
          },
          total: { $sum: { $multiply: ['$co2Amount', '$quantity'] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Community average (simplified: average across all users this week)
    const communityAvg = await Activity.aggregate([
      { $match: { loggedAt: { $gte: weekStart } } },
      {
        $group: {
          _id: '$user',
          userTotal: { $sum: { $multiply: ['$co2Amount', '$quantity'] } },
        },
      },
      {
        $group: {
          _id: null,
          communityAverage: { $avg: '$userTotal' },
          userCount: { $sum: 1 },
        },
      },
    ]);

    const user = await User.findById(req.user._id);
    const weeklyTotal = weeklyBreakdown.reduce((sum, c) => sum + c.total, 0);

    res.json({
      weeklyTotal: Math.round(weeklyTotal * 10) / 10,
      weeklyBreakdown,
      monthlyTotal: monthlyTotal[0]?.total
        ? Math.round(monthlyTotal[0].total * 10) / 10
        : 0,
      allTimeTotal: allTimeTotal[0]?.total
        ? Math.round(allTimeTotal[0].total * 10) / 10
        : 0,
      dailyBreakdown,
      communityAverage: communityAvg[0]
        ? Math.round(communityAvg[0].communityAverage * 10) / 10
        : null,
      weeklyGoal: user.weeklyGoal,
      streak: user.streak,
      goalProgress: user.weeklyGoal
        ? Math.min(100, Math.round((weeklyTotal / user.weeklyGoal) * 100))
        : 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to generate summary' });
  }
});

module.exports = router;
