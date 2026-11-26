const API = require('../models/API');
const User = require('../models/User');
const { API_CATEGORIES } = require('../models/API');
const { isValidObjectId, sanitizePositiveInt } = require('../utils/validators');
const { recordCategoryInteraction } = require('../services/recommendationService');

/**
 * GET /api/apis
 * Supports search, category filtering, sorting, featured/popular filters, and pagination.
 */
async function getAllApis(req, res, next) {
  try {
    const {
      search = '',
      category = 'All',
      sort = 'popular',
      featured,
      page = 1,
      limit = 9,
    } = req.query;

    const currentPage = sanitizePositiveInt(page, 1, 100);
    const pageSize = sanitizePositiveInt(limit, 9, 50);

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { provider: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    const sortOptions = {
      popular: { popularity: -1, rating: -1 },
      rating: { rating: -1, popularity: -1 },
      newest: { createdAt: -1 },
      name: { name: 1 },
    };

    const sortQuery = sortOptions[sort] || sortOptions.popular;

    const [apis, total, featuredApis, popularApis, categoryCounts] = await Promise.all([
      API.find(filter)
        .sort(sortQuery)
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      API.countDocuments(filter),
      API.find({ featured: true }).sort({ popularity: -1 }).limit(4).lean(),
      API.find({}).sort({ popularity: -1 }).limit(4).lean(),
      API.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

    return res.status(200).json({
      success: true,
      apis,
      featuredApis,
      popularApis,
      categories: API_CATEGORIES,
      categoryCounts: categoryCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/apis/categories
 */
async function getCategories(_req, res, next) {
  try {
    const counts = await API.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const countMap = counts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      categories: API_CATEGORIES.map((name) => ({
        name,
        count: countMap[name] || 0,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/apis/:id
 * Fetches API details by ID or slug, increments popularity, and tracks user history if authenticated.
 */
async function getApiById(req, res, next) {
  try {
    const { id } = req.params;
    const query = isValidObjectId(id) ? { _id: id } : { slug: id };

    const api = await API.findOneAndUpdate(query, { $inc: { popularity: 1 } }, { new: true }).lean();

    if (!api) {
      return res.status(404).json({
        success: false,
        message: 'API not found.',
      });
    }

    if (req.user) {
      const user = await User.findById(req.user._id);
      if (user) {
        const filtered = (user.recentlyAccessedApis || []).filter(
          (entry) => String(entry.api) !== String(api._id)
        );
        user.recentlyAccessedApis = [{ api: api._id, accessedAt: new Date() }, ...filtered].slice(
          0,
          10
        );
        await user.save();
        await recordCategoryInteraction(user._id, api.category, 1);
      }
    }

    return res.status(200).json({
      success: true,
      api,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/apis
 */
async function createApi(req, res, next) {
  try {
    const {
      name,
      shortDescription,
      description,
      category,
      provider,
      version,
      features,
      exampleEndpoint,
      httpMethod,
      requestExample,
      responseExample,
      authRequirements,
      tags,
    } = req.body;

    if (!name || !shortDescription || !description || !category || !provider) {
      return res.status(400).json({
        success: false,
        message: 'Name, shortDescription, description, category, and provider are required.',
      });
    }

    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSlug = `${baseSlug || 'api'}-${Date.now().toString(36).slice(-4)}`;

    const api = await API.create({
      name: name.trim(),
      slug: uniqueSlug,
      shortDescription,
      description,
      category,
      provider,
      version: version || 'v1.0',
      isSampleDemo: true,
      baseUrl: `/api/gateway/v1/${uniqueSlug}`,
      features: Array.isArray(features) ? features : [],
      exampleEndpoint: exampleEndpoint || `/api/gateway/v1/${uniqueSlug}`,
      httpMethod: httpMethod || 'GET',
      requestExample: requestExample || `curl -X GET "http://localhost:5000/api/gateway/v1/${uniqueSlug}" -H "x-api-key: YOUR_API_KEY"`,
      responseExample: responseExample || { status: 'ok', message: 'Sample response' },
      authRequirements: authRequirements || 'API Key required in x-api-key header',
      tags: Array.isArray(tags) ? tags : [],
    });

    return res.status(201).json({
      success: true,
      message: 'API created successfully.',
      api,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/apis/:id
 */
async function updateApi(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid API ID.' });
    }

    const allowedUpdates = [
      'name',
      'shortDescription',
      'description',
      'category',
      'provider',
      'version',
      'rating',
      'featured',
      'features',
      'documentation',
      'exampleEndpoint',
      'httpMethod',
      'requestExample',
      'responseExample',
      'authRequirements',
      'tags',
    ];

    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const api = await API.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!api) {
      return res.status(404).json({ success: false, message: 'API not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'API updated successfully.',
      api,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/apis/:id
 */
async function deleteApi(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid API ID.' });
    }

    const deleted = await API.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'API not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'API deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllApis,
  getCategories,
  getApiById,
  createApi,
  updateApi,
  deleteApi,
};
