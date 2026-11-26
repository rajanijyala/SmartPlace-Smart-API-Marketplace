const crypto = require('crypto');

/**
 * Generates a cryptographically secure API key with a recognizable SmartPlace prefix.
 * Returns rawKey (shown once to the user), keyHash (SHA-256 stored in DB),
 * keyPrefix, and maskedKey for safe future display.
 */
function generateSecureApiKey() {
  const randomSecret = crypto.randomBytes(24).toString('hex');
  const rawKey = `sp_live_${randomSecret}`;
  const keyHash = hashApiKey(rawKey);
  const keyPrefix = rawKey.slice(0, 12);
  const lastFour = rawKey.slice(-4);
  const maskedKey = `${keyPrefix}${'•'.repeat(16)}${lastFour}`;

  return {
    rawKey,
    keyHash,
    keyPrefix,
    maskedKey,
  };
}

/**
 * Hashes a raw API key using SHA-256 before database lookup or storage.
 */
function hashApiKey(rawKey) {
  return crypto.createHash('sha256').update(String(rawKey).trim()).digest('hex');
}

module.exports = {
  generateSecureApiKey,
  hashApiKey,
};
