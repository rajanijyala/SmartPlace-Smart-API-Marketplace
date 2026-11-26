const API = require('../models/API');
const UserPreference = require('../models/UserPreference');
const {
  getPersonalizedRecommendations,
  getSimilarApis,
} = require('../services/recommendationService');
const { isValidObjectId } = require('../utils/validators');

/**
 * GET /api/recommendations
 * Returns personalized recommendations, popular APIs, recently added APIs,
 * and category-based recommendations.
 */
async function getRecommendations(req, res, next) {
  try {
    const limit = Math.min(Number.parseInt(req.query.limit, 10) || 6, 16);

    const [personalized, popularApis, recentlyAddedApis, preference] = await Promise.all([
      getPersonalizedRecommendations(req.user, limit),
      API.find({}).sort({ popularity: -1 }).limit(4).lean(),
      API.find({}).sort({ createdAt: -1 }).limit(4).lean(),
      req.user ? UserPreference.findOne({ user: req.user._id }).lean() : null,
    ]);

    const preferredCategory =
      req.query.category ||
      (preference?.preferredCategories && preference.preferredCategories[0]) ||
      'Artificial Intelligence';

    const categoryApis = await API.find({ category: preferredCategory })
      .sort({ rating: -1, popularity: -1 })
      .limit(4)
      .lean();

    return res.status(200).json({
      success: true,
      engineType: personalized.engineType,
      weights: personalized.weights,
      recommendations: personalized.recommendations,
      popularApis,
      recentlyAddedApis,
      categoryHighlight: {
        category: preferredCategory,
        apis: categoryApis,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/recommendations/similar/:apiId
 */
async function getSimilar(req, res, next) {
  try {
    const { apiId } = req.params;
    if (!isValidObjectId(apiId)) {
      return res.status(400).json({ success: false, message: 'Invalid API ID.' });
    }

    const similar = await getSimilarApis(apiId, 4);
    return res.status(200).json({
      success: true,
      similar,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getRecommendations,
  getSimilar,
};
