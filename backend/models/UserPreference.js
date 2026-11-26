const mongoose = require('mongoose');
const { API_CATEGORIES } = require('./API');

const userPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    preferredCategories: {
      type: [String],
      enum: API_CATEGORIES,
      default: [],
    },
    interestedTags: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    useCase: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    categoryInteractions: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('UserPreference', userPreferenceSchema);
