const APIUsage = require('../models/APIUsage');
const APIKey = require('../models/APIKey');
const User = require('../models/User');

/**
 * GET /api/analytics/dashboard
 * Returns consolidated usage metrics, active/revoked keys, daily request series,
 * top used APIs, recently accessed APIs, and recent request logs.
 */
async function getDashboardStats(req, res, next) {
  try {
    const userId = req.user._id;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      userDoc,
      activeKeysCount,
      revokedKeysCount,
      totalRequests,
      successfulRequests,
      failedRequests,
      distinctApisUsed,
      recentLogs,
      dailySeriesRaw,
      perApiUsageRaw,
    ] = await Promise.all([
      User.findById(userId)
        .populate(
          'recentlyAccessedApis.api',
          'name slug category provider version rating ratingCount popularity isSampleDemo shortDescription'
        )
        .lean(),
      APIKey.countDocuments({ user: userId, status: 'active' }),
      APIKey.countDocuments({ user: userId, status: 'revoked' }),
      APIUsage.countDocuments({ user: userId }),
      APIUsage.countDocuments({ user: userId, success: true }),
      APIUsage.countDocuments({ user: userId, success: false }),
      APIUsage.distinct('api', { user: userId }),
      APIUsage.find({ user: userId })
        .populate('api', 'name slug category')
        .populate('apiKey', 'name maskedKey status')
        .sort({ requestedAt: -1 })
        .limit(12)
        .lean(),
      APIUsage.aggregate([
        { $match: { user: userId, requestedAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$requestedAt' } },
            total: { $sum: 1 },
            success: { $sum: { $cond: ['$success', 1, 0] } },
            failed: { $sum: { $cond: ['$success', 0, 1] } },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      APIUsage.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: '$api',
            requests: { $sum: 1 },
            successCount: { $sum: { $cond: ['$success', 1, 0] } },
            avgLatencyMs: { $avg: '$responseTimeMs' },
          },
        },
        { $sort: { requests: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'apis',
            localField: '_id',
            foreignField: '_id',
            as: 'apiInfo',
          },
        },
        { $unwind: '$apiInfo' },
        {
          $project: {
            apiId: '$_id',
            name: '$apiInfo.name',
            category: '$apiInfo.category',
            requests: 1,
            successCount: 1,
            avgLatencyMs: { $round: ['$avgLatencyMs', 0] },
          },
        },
      ]),
    ]);

    // Build complete 7-day chart timeline (filling 0s for days with no calls)
    const seriesMap = new Map(dailySeriesRaw.map((d) => [d._id, d]));
    const dailyUsage = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const iso = date.toISOString().slice(0, 10);
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      const entry = seriesMap.get(iso);
      dailyUsage.push({
        date: iso,
        label,
        total: entry ? entry.total : 0,
        success: entry ? entry.success : 0,
        failed: entry ? entry.failed : 0,
      });
    }

    const recentApis = (userDoc?.recentlyAccessedApis || [])
      .filter((item) => item.api)
      .map((item) => ({
        ...item.api,
        accessedAt: item.accessedAt,
      }));

    const accessedSet = new Set([
      ...distinctApisUsed.map(String),
      ...recentApis.map((a) => String(a._id)),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalApisAccessed: accessedSet.size,
        activeApiKeys: activeKeysCount,
        revokedApiKeys: revokedKeysCount,
        totalRequests,
        successfulRequests,
        failedRequests,
        successRate: totalRequests > 0 ? Math.round((successfulRequests / totalRequests) * 100) : 100,
      },
      dailyUsage,
      topApis: perApiUsageRaw,
      recentlyAccessedApis: recentApis,
      recentLogs,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboardStats,
};
