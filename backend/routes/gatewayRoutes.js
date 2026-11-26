const express = require('express');
const rateLimit = require('express-rate-limit');
const { validateGatewayApiKey } = require('../middleware/apiGatewayMiddleware');
const { buildSimulatedGatewayResponse } = require('../services/gatewaySimulatorService');

const router = express.Router();

const gatewayLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'RATE_LIMIT_EXCEEDED',
    message: 'API Gateway rate limit exceeded (60 requests/min). Please retry shortly.',
  },
});

function handleGatewayExecution(req, res) {
  const { api } = req.gatewayContext;
  const payload = buildSimulatedGatewayResponse(api, req);
  return res.status(200).json(payload);
}

router.use(gatewayLimiter);
router.all('/v1/:slug', validateGatewayApiKey, handleGatewayExecution);
router.all('/v1/:slug/*', validateGatewayApiKey, handleGatewayExecution);

module.exports = router;
