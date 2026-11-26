const User = require('../models/User');
const UserPreference = require('../models/UserPreference');
const API = require('../models/API');
const { isValidObjectId } = require('../utils/validators');

/**
 * GET /api/users/profile
 */
async function getProfile(req, res, next) {
  try {
    const [user, preferences] = await Promise.all([
      User.findById(req.user._id)
        .select('-password -__v')
        .populate(
          'savedApis',
          'name slug category provider version rating ratingCount popularity isSampleDemo shortDescription'
        )
        .populate(
          'recentlyAccessedApis.api',
          'name slug category provider version rating ratingCount popularity isSampleDemo shortDescription'
        )
        .lean(),
      UserPreference.findOne({ user: req.user._id }).lean(),
    ]);

    return res.status(200).json({
      success: true,
      user,
      preferences,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/users/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { fullName } = req.body;
    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName: String(fullName).trim() },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated.',
      user,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/users/saved-apis/:apiId
 * Toggles saving/bookmarking an API.
 */
async function toggleSavedApi(req, res, next) {
  try {
    const { apiId } = req.params;
    if (!isValidObjectId(apiId)) {
      return res.status(400).json({ success: false, message: 'Invalid API ID.' });
    }

    const api = await API.findById(apiId);
    if (!api) {
      return res.status(404).json({ success: false, message: 'API not found.' });
    }

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedApis.some((id) => String(id) === String(apiId));

    if (alreadySaved) {
      user.savedApis = user.savedApis.filter((id) => String(id) !== String(apiId));
    } else {
      user.savedApis.push(api._id);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      saved: !alreadySaved,
      savedApis: user.savedApis,
      message: alreadySaved ? 'Removed from saved APIs.' : 'Saved to your API bookmarks.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/preferences
 */
async function getPreferences(req, res, next) {
  try {
    let preferences = await UserPreference.findOne({ user: req.user._id }).lean();
    if (!preferences) {
      preferences = await UserPreference.create({
        user: req.user._id,
        preferredCategories: [],
        interestedTags: [],
      });
    }

    return res.status(200).json({
      success: true,
      preferences,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/users/preferences
 */
async function updatePreferences(req, res, next) {
  try {
    const { preferredCategories, interestedTags, experienceLevel, useCase } = req.body;

    const updates = {};
    if (Array.isArray(preferredCategories)) {
      updates.preferredCategories = preferredCategories;
    }
    if (Array.isArray(interestedTags)) {
      updates.interestedTags = interestedTags
        .map((t) => String(t).trim().toLowerCase())
        .filter(Boolean);
    }
    if (experienceLevel) {
      updates.experienceLevel = experienceLevel;
    }
    if (useCase !== undefined) {
      updates.useCase = String(useCase).trim();
    }

    const preferences = await UserPreference.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Preferences saved. Your recommendations have been updated.',
      preferences,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  toggleSavedApi,
  getPreferences,
  updatePreferences,
};
