const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    api: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'API',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Key label is required'],
      trim: true,
      maxlength: 80,
    },
    keyPrefix: {
      type: String,
      required: true,
    },
    maskedKey: {
      type: String,
      required: true,
    },
    keyHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'revoked'],
      default: 'active',
      index: true,
    },
    usageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

apiKeySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('APIKey', apiKeySchema);
