const API = require('../models/API');
const UserPreference = require('../models/UserPreference');
const APIUsage = require('../models/APIUsage');

/**
 * Modular Rule-Based Weighted Recommendation Engine.
 *
 * Weights:
 * - Category match: 40%
 * - Popularity: 25%
 * - Rating: 20%
 * - User activity and preferences (tags, implicit interactions, saved/recent overlap): 15%
 *
 * Designed as an isolated service so an ML/collaborative-filtering ranker can be
 * swapped in later without changing controller or frontend contracts.
 */
const WEIGHTS = {
  CATEGORY_MATCH: 0.4,
  POPULARITY: 0.25,
  RATING: 0.2,
  USER_ACTIVITY: 0.15,
};

/**
 * Computes personalized API recommendations with human-readable explanations.
 */
async function getPersonalizedRecommendations(user, limit = 8) {
  const [allApis, preference, usageRecords] = await Promise.all([
    API.find({}).lean(),
    user ? UserPreference.findOne({ user: user._id }).lean() : null,
    user ? APIUsage.find({ user: user._id }).select('api').lean() : [],
  ]);

  if (!allApis.length) {
    return {
      engineType: 'Rule-based weighted scoring engine (v1)',
      weights: WEIGHTS,
      recommendations: [],
    };
  }

  const maxPopularity = Math.max(...allApis.map((a) => a.popularity || 0), 1);

  const preferredCategories = new Set(preference?.preferredCategories || []);
  const interestedTags = new Set(
    (preference?.interestedTags || []).map((t) => String(t).toLowerCase().trim())
  );

  const interactionMap = preference?.categoryInteractions || {};
  const recentEntries = user?.recentlyAccessedApis || [];
  const savedSet = new Set((user?.savedApis || []).map((id) => String(id)));
  const usedApiSet = new Set(usageRecords.map((r) => String(r.api)));

  const recentCategoryWeights = {};
  recentEntries.forEach((entry, index) => {
    const matched = allApis.find((a) => String(a._id) === String(entry.api));
    if (matched) {
      const recencyBoost = Math.max(1, recentEntries.length - index);
      recentCategoryWeights[matched.category] =
        (recentCategoryWeights[matched.category] || 0) + recencyBoost;
    }
  });

  const maxInteraction = Math.max(
    ...Object.values(interactionMap).map(Number),
    ...Object.values(recentCategoryWeights),
    1
  );

  const scored = [];
  const seenSlugs = new Set();

  for (const api of allApis) {
    if (seenSlugs.has(api.slug)) continue;
    seenSlugs.add(api.slug);

    const reasons = [];

    // 1. Category Match (40%)
    let categoryScore = 0;
    const isExplicitCategory = preferredCategories.has(api.category);
    const recentCatScore = (recentCategoryWeights[api.category] || 0) / maxInteraction;
    const interactionCatScore = (Number(interactionMap[api.category]) || 0) / maxInteraction;

    if (isExplicitCategory) {
      categoryScore = 1;
      reasons.push(`Matches your preferred "${api.category}" category`);
    } else if (recentCatScore > 0 || interactionCatScore > 0) {
      categoryScore = Math.min(0.85, Math.max(recentCatScore, interactionCatScore));
      reasons.push(`Aligns with your recent exploration in ${api.category}`);
    } else if (!preferredCategories.size && api.featured) {
      categoryScore = 0.5;
      reasons.push('Featured starter API for new SmartPlace developers');
    }

    // 2. Popularity (25%)
    const popularityScore = (api.popularity || 0) / maxPopularity;
    if (popularityScore >= 0.75) {
      reasons.push(`High developer adoption (${api.popularity.toLocaleString()} popularity score)`);
    }

    // 3. Rating (20%)
    const ratingScore = Math.min(1, Math.max(0, (api.rating || 0) / 5));
    if (api.rating >= 4.7) {
      reasons.push(`Top-rated by developers (${api.rating.toFixed(1)}/5.0)`);
    }

    // 4. User Activity & Preferences (15%)
    let activityScore = 0;
    const apiTags = (api.tags || []).map((t) => String(t).toLowerCase());
    const matchingTags = apiTags.filter((tag) => interestedTags.has(tag));

    if (matchingTags.length > 0) {
      activityScore += Math.min(0.6, matchingTags.length * 0.25);
      reasons.push(`Matches your interest tags: ${matchingTags.slice(0, 2).join(', ')}`);
    }

    if (savedSet.has(String(api._id))) {
      activityScore += 0.25;
      reasons.push('Bookmarked in your saved APIs');
    }

    if (usedApiSet.has(String(api._id))) {
      activityScore += 0.15;
    }

    if (preference?.useCase) {
      const useCaseLower = preference.useCase.toLowerCase();
      const textBlob = `${api.name} ${api.shortDescription} ${apiTags.join(' ')}`.toLowerCase();
      const words = useCaseLower.split(/\s+/).filter((w) => w.length > 3);
      if (words.some((word) => textBlob.includes(word))) {
        activityScore += 0.3;
        reasons.push(`Fits your "${preference.useCase}" project use case`);
      }
    }

    activityScore = Math.min(1, activityScore);

    const totalScore =
      categoryScore * WEIGHTS.CATEGORY_MATCH +
      popularityScore * WEIGHTS.POPULARITY +
      ratingScore * WEIGHTS.RATING +
      activityScore * WEIGHTS.USER_ACTIVITY;

    if (reasons.length === 0) {
      reasons.push(`Well-rated ${api.category} API (${api.rating.toFixed(1)}★) with solid reliability`);
    }

    scored.push({
      api,
      score: Number((totalScore * 100).toFixed(1)),
      scoreBreakdown: {
        categoryMatch: Number((categoryScore * WEIGHTS.CATEGORY_MATCH * 100).toFixed(1)),
        popularity: Number((popularityScore * WEIGHTS.POPULARITY * 100).toFixed(1)),
        rating: Number((ratingScore * WEIGHTS.RATING * 100).toFixed(1)),
        userActivity: Number((activityScore * WEIGHTS.USER_ACTIVITY * 100).toFixed(1)),
      },
      reasons,
    });
  }

  scored.sort((a, b) => b.score - a.score || b.api.rating - a.api.rating);

  return {
    engineType: 'Rule-based weighted scoring engine (v1)',
    weights: WEIGHTS,
    recommendations: scored.slice(0, limit),
  };
}

/**
 * Computes similar APIs for a given API based on category and tag overlap.
 */
async function getSimilarApis(apiId, limit = 4) {
  const target = await API.findById(apiId).lean();
  if (!target) return [];

  const others = await API.find({ _id: { $ne: target._id } }).lean();
  const targetTags = new Set((target.tags || []).map((t) => t.toLowerCase()));

  const ranked = others.map((candidate) => {
    let score = 0;
    const reasons = [];

    if (candidate.category === target.category) {
      score += 60;
      reasons.push(`Same category (${target.category})`);
    }

    const overlap = (candidate.tags || []).filter((t) => targetTags.has(t.toLowerCase()));
    if (overlap.length > 0) {
      score += Math.min(30, overlap.length * 10);
      reasons.push(`Shared capabilities: ${overlap.slice(0, 2).join(', ')}`);
    }

    score += (candidate.rating || 0) * 2;
    if (reasons.length === 0) {
      reasons.push('Complementary developer utility in SmartPlace');
    }

    return {
      api: candidate,
      similarityScore: Number(score.toFixed(1)),
      reasons,
    };
  });

  ranked.sort((a, b) => b.similarityScore - a.similarityScore);
  return ranked.slice(0, limit);
}

/**
 * Tracks implicit user category interest when a user views or calls an API.
 */
async function recordCategoryInteraction(userId, category, weight = 1) {
  if (!userId || !category) return;
  await UserPreference.findOneAndUpdate(
    { user: userId },
    { $inc: { [`categoryInteractions.${category}`]: weight } },
    { upsert: true, new: true }
  );
}

module.exports = {
  WEIGHTS,
  getPersonalizedRecommendations,
  getSimilarApis,
  recordCategoryInteraction,
};
