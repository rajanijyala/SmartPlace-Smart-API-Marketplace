const APIKey = require('../models/APIKey');
const API = require('../models/API');
const APIUsage = require('../models/APIUsage');
const { hashApiKey } = require('../utils/apiKeyUtils');

/**
 * API Gateway authentication & logging middleware.
 * Validates the x-api-key header (or Authorization: ApiKey <key>),
 * rejects invalid/revoked keys, ensures key matches target API slug,
 * and records APIUsage metrics when response finishes.
 */
async function validateGatewayApiKey(req, res, next) {
  const startTime = Date.now();
  const rawKey =
    req.headers['x-api-key'] ||
    (req.headers.authorization && req.headers.authorization.startsWith('ApiKey ')
      ? req.headers.authorization.slice(7).trim()
      : '');

  const { slug } = req.params;

  if (!rawKey) {
    return res.status(401).json({
      success: false,
      error: 'MISSING_API_KEY',
      message: 'API key is required. Pass it in the "x-api-key" request header.',
    });
  }

  try {
    const targetApi = await API.findOne({ slug });
    if (!targetApi) {
      return res.status(404).json({
        success: false,
        error: 'API_NOT_FOUND',
        message: `No API registered under slug "${slug}".`,
      });
    }

    const keyHash = hashApiKey(rawKey);
    const keyRecord = await APIKey.findOne({ keyHash }).select('+keyHash');

    if (!keyRecord) {
      return res.status(401).json({
        success: false,
        error: 'INVALID_API_KEY',
        message: 'Invalid API key. Generate a valid key from your SmartPlace dashboard.',
      });
    }

    if (keyRecord.status === 'revoked') {
      await APIUsage.create({
        user: keyRecord.user,
        api: targetApi._id,
        apiKey: keyRecord._id,
        endpoint: req.originalUrl,
        method: req.method,
        statusCode: 403,
        success: false,
        responseTimeMs: Date.now() - startTime,
        errorMessage: 'Attempted request with a revoked API key',
        ipAddress: req.ip || '',
      });

      return res.status(403).json({
        success: false,
        error: 'REVOKED_API_KEY',
        message: 'This API key has been revoked and can no longer access the gateway.',
      });
    }

    if (String(keyRecord.api) !== String(targetApi._id)) {
      await APIUsage.create({
        user: keyRecord.user,
        api: targetApi._id,
        apiKey: keyRecord._id,
        endpoint: req.originalUrl,
        method: req.method,
        statusCode: 403,
        success: false,
        responseTimeMs: Date.now() - startTime,
        errorMessage: 'API key is not authorized for this API endpoint',
        ipAddress: req.ip || '',
      });

      return res.status(403).json({
        success: false,
        error: 'API_KEY_SCOPE_MISMATCH',
        message: 'This API key is scoped to a different API. Generate a key for this API first.',
      });
    }

    req.gatewayContext = {
      api: targetApi,
      apiKey: keyRecord,
      startTime,
    };

    res.on('finish', async () => {
      try {
        const statusCode = res.statusCode;
        const success = statusCode >= 200 && statusCode < 400;

        await Promise.all([
          APIUsage.create({
            user: keyRecord.user,
            api: targetApi._id,
            apiKey: keyRecord._id,
            endpoint: req.originalUrl,
            method: req.method,
            statusCode,
            success,
            responseTimeMs: Date.now() - startTime,
            errorMessage: success ? null : `Gateway returned status ${statusCode}`,
            ipAddress: req.ip || '',
          }),
          APIKey.updateOne(
            { _id: keyRecord._id },
            { $inc: { usageCount: 1 }, $set: { lastUsedAt: new Date() } }
          ),
          API.updateOne({ _id: targetApi._id }, { $inc: { popularity: 1 } }),
        ]);
      } catch (logError) {
        console.error('[Gateway] Usage logging failed:', logError.message);
      }
    });

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  validateGatewayApiKey,
};
