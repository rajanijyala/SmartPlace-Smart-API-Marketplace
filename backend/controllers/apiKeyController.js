const APIKey = require('../models/APIKey');
const API = require('../models/API');
const { generateSecureApiKey } = require('../utils/apiKeyUtils');
const { isValidObjectId } = require('../utils/validators');
const { recordCategoryInteraction } = require('../services/recommendationService');

/**
 * POST /api/keys
 * Generates a new API key, hashes it before saving, and returns the raw key ONCE.
 */
async function generateApiKey(req, res, next) {
  try {
    const { apiId, name } = req.body;

    if (!apiId || !isValidObjectId(apiId)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid API to generate a key for.',
      });
    }

    const targetApi = await API.findById(apiId);
    if (!targetApi) {
      return res.status(404).json({
        success: false,
        message: 'Selected API does not exist.',
      });
    }

    const rawLabel = (name && String(name).trim()) || `${targetApi.name} Key`;
    const keyLabel = rawLabel.slice(0, 80);
    const { rawKey, keyHash, keyPrefix, maskedKey } = generateSecureApiKey();

    const apiKey = await APIKey.create({
      user: req.user._id,
      api: targetApi._id,
      name: keyLabel,
      keyPrefix,
      maskedKey,
      keyHash,
      status: 'active',
    });

    await Promise.all([
      API.updateOne({ _id: targetApi._id }, { $inc: { popularity: 5 } }),
      recordCategoryInteraction(req.user._id, targetApi.category, 2),
    ]);

    const populated = await APIKey.findById(apiKey._id)
      .populate('api', 'name slug category exampleEndpoint httpMethod baseUrl')
      .lean();

    return res.status(201).json({
      success: true,
      message: 'API key generated successfully. Copy it now — it will not be shown again.',
      rawKey,
      apiKey: populated,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/keys
 * Lists all API keys belonging to the authenticated user (masked only).
 */
async function getUserApiKeys(req, res, next) {
  try {
    const keys = await APIKey.find({ user: req.user._id })
      .populate('api', 'name slug category provider exampleEndpoint httpMethod baseUrl')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      keys,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/keys/:id/revoke
 * Revokes an active API key owned by the authenticated user.
 */
async function revokeApiKey(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid API key ID.' });
    }

    const key = await APIKey.findOne({ _id: id, user: req.user._id });
    if (!key) {
      return res.status(404).json({ success: false, message: 'API key not found.' });
    }

    if (key.status === 'revoked') {
      return res.status(400).json({
        success: false,
        message: 'This API key is already revoked.',
      });
    }

    key.status = 'revoked';
    key.revokedAt = new Date();
    await key.save();

    const populated = await APIKey.findById(key._id)
      .populate('api', 'name slug category provider exampleEndpoint httpMethod baseUrl')
      .lean();

    return res.status(200).json({
      success: true,
      message: 'API key revoked successfully.',
      apiKey: populated,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  generateApiKey,
  getUserApiKeys,
  revokeApiKey,
};
