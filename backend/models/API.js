const mongoose = require('mongoose');

const API_CATEGORIES = [
  'Weather',
  'Payment',
  'Maps',
  'Artificial Intelligence',
  'Authentication',
  'News',
  'Finance',
  'Communication',
  'Education',
  'Social Media',
];

const queryParamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: 'string' },
    required: { type: Boolean, default: false },
    description: { type: String, required: true },
  },
  { _id: false }
);

const apiSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'API name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: [true, 'API slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: 220,
    },
    description: {
      type: String,
      required: [true, 'Full description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: API_CATEGORIES,
      index: true,
    },
    provider: {
      type: String,
      required: [true, 'Provider name is required'],
      trim: true,
    },
    version: {
      type: String,
      default: 'v1.0',
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    popularity: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isSampleDemo: {
      type: Boolean,
      default: true,
    },
    baseUrl: {
      type: String,
      required: true,
    },
    features: {
      type: [String],
      default: [],
    },
    documentation: {
      summary: { type: String, default: '' },
      rateLimitPerMinute: { type: Number, default: 60 },
      authHeader: { type: String, default: 'x-api-key' },
      queryParams: { type: [queryParamSchema], default: [] },
    },
    exampleEndpoint: {
      type: String,
      required: true,
    },
    httpMethod: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'DELETE'],
      default: 'GET',
    },
    requestExample: {
      type: String,
      required: true,
    },
    responseExample: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    authRequirements: {
      type: String,
      default: 'API Key required in x-api-key request header',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

apiSchema.index({
  name: 'text',
  shortDescription: 'text',
  description: 'text',
  category: 'text',
  provider: 'text',
  tags: 'text',
});

module.exports = mongoose.model('API', apiSchema);
module.exports.API_CATEGORIES = API_CATEGORIES;
