const mongoose = require('mongoose');
require('dotenv').config();
const API = require('../models/API');
const connectDB = require('../config/db');

/**
 * 16 realistic DEMONSTRATION APIs across all 10 SmartPlace categories.
 * Clearly flagged with `isSampleDemo: true`. These connect to SmartPlace's
 * local simulated API Gateway for safe end-to-end testing without external keys.
 */
const sampleApis = [
  {
    name: 'WeatherPulse Forecast API',
    slug: 'weather-pulse-forecast',
    shortDescription: 'Simulated hyper-local weather conditions, 7-day forecasts, and air quality telemetry.',
    description:
      'Sample demonstration API providing current meteorological readings, hourly forecasts, humidity, wind speed, and AQI metrics for global cities via the SmartPlace demo gateway.',
    category: 'Weather',
    provider: 'AeroMetrics Demo Labs',
    version: 'v1.2',
    rating: 4.8,
    ratingCount: 342,
    popularity: 940,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/weather-pulse-forecast',
    features: [
      'Real-time simulated temperature & feels-like index',
      'Air Quality Index (AQI) & UV radiation metrics',
      'Multi-city query parameter support',
      'Low-latency JSON telemetry response',
    ],
    documentation: {
      summary: 'Query simulated weather conditions by passing a `city` query parameter.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'city', type: 'string', required: false, description: 'City name (default: Bengaluru)' },
        { name: 'units', type: 'string', required: false, description: 'metric or imperial (default: metric)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/weather-pulse-forecast?city=Bengaluru',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/weather-pulse-forecast?city=Bengaluru" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Gateway Response',
      city: 'Bengaluru',
      temperatureC: 24.6,
      condition: 'Partly Cloudy',
      humidityPercent: 64,
      windKph: 14.2,
      aqi: 48,
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['weather', 'forecast', 'climate', 'aqi', 'telemetry'],
  },
  {
    name: 'StormGuard Climate Alerts API',
    slug: 'stormguard-climate-alerts',
    shortDescription: 'Demonstration severe weather alert feeds, rainfall radar snapshots, and storm risk scores.',
    description:
      'Sample demonstration API delivering severe weather advisories, monsoon rainfall estimates, and localized storm risk indices for logistics and travel apps.',
    category: 'Weather',
    provider: 'SkyWatch Demo Systems',
    version: 'v1.0',
    rating: 4.5,
    ratingCount: 148,
    popularity: 610,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/stormguard-climate-alerts',
    features: [
      'Simulated severe weather alert severity levels',
      'Precipitation probability and storm radius',
      'Region-based advisory filtering',
    ],
    documentation: {
      summary: 'Retrieve simulated severe weather alerts for a region or city.',
      rateLimitPerMinute: 45,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'region', type: 'string', required: false, description: 'Region or city code (default: IN-KA)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/stormguard-climate-alerts?region=IN-KA',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/stormguard-climate-alerts?region=IN-KA" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Gateway Response',
      region: 'IN-KA',
      alertLevel: 'Moderate',
      advisory: 'Scattered evening thunderstorms expected',
      precipitationMm: 18.4,
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['weather', 'alerts', 'storms', 'radar'],
  },
  {
    name: 'PayFlow Sandbox Checkout API',
    slug: 'payflow-sandbox-checkout',
    shortDescription: 'Simulated payment intent creation, fee breakdown, and sandbox transaction verification.',
    description:
      'Sample demonstration Payment API for testing checkout flows, multi-currency fee calculations, and simulated payment intent statuses without touching real banking networks.',
    category: 'Payment',
    provider: 'PayFlow Sandbox Inc.',
    version: 'v2.1',
    rating: 4.9,
    ratingCount: 512,
    popularity: 985,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/payflow-sandbox-checkout',
    features: [
      'Simulated payment intent creation',
      'Currency & processing fee calculation',
      'Idempotent transaction reference IDs',
      'Sandbox webhook payload preview',
    ],
    documentation: {
      summary: 'Create a simulated checkout payment intent with amount and currency.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'amount', type: 'number', required: false, description: 'Order amount in major units (default: 499)' },
        { name: 'currency', type: 'string', required: false, description: 'ISO currency code (default: INR)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/payflow-sandbox-checkout?amount=499&currency=INR',
    httpMethod: 'POST',
    requestExample: 'curl -X POST "http://localhost:5000/api/gateway/v1/payflow-sandbox-checkout" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"amount": 499, "currency": "INR"}\'',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Sandbox Payment Response',
      intentId: 'pi_demo_893412',
      amount: 499,
      currency: 'INR',
      platformFee: 9.98,
      status: 'requires_confirmation',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['payment', 'checkout', 'sandbox', 'fintech'],
  },
  {
    name: 'GeoRoute Navigator API',
    slug: 'georoute-navigator',
    shortDescription: 'Demonstration geocoding, reverse coordinates lookup, and estimated travel route distances.',
    description:
      'Sample demonstration Maps API offering forward geocoding, route distance calculation, and estimated drive times between waypoints.',
    category: 'Maps',
    provider: 'CartoGrid Demo',
    version: 'v1.4',
    rating: 4.7,
    ratingCount: 276,
    popularity: 830,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/georoute-navigator',
    features: [
      'Simulated address-to-coordinate geocoding',
      'Estimated route distance & travel duration',
      'Traffic congestion factor simulation',
    ],
    documentation: {
      summary: 'Calculate a simulated route between origin and destination.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'origin', type: 'string', required: false, description: 'Start city or address' },
        { name: 'destination', type: 'string', required: false, description: 'Target city or address' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/georoute-navigator?origin=Bengaluru&destination=Mysuru',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/georoute-navigator?origin=Bengaluru&destination=Mysuru" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Gateway Response',
      origin: 'Bengaluru',
      destination: 'Mysuru',
      distanceKm: 143.5,
      estimatedMinutes: 165,
      trafficStatus: 'Moderate',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['maps', 'geocoding', 'routing', 'navigation'],
  },
  {
    name: 'NovaMind Text Summarizer API',
    slug: 'novamind-text-summarizer',
    shortDescription: 'Simulated AI text summarization, keyword extraction, and sentiment scoring endpoint.',
    description:
      'Sample demonstration Artificial Intelligence API that returns deterministic extractive summaries, key topic tags, and sentiment polarity scores for developer testing.',
    category: 'Artificial Intelligence',
    provider: 'NovaMind Demo AI',
    version: 'v3.0',
    rating: 4.9,
    ratingCount: 620,
    popularity: 995,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/novamind-text-summarizer',
    features: [
      'Simulated abstractive-style text condensation',
      'Automated keyword & entity extraction',
      'Sentiment confidence score breakdown',
      'Token count estimation',
    ],
    documentation: {
      summary: 'Submit text in JSON body to receive a simulated AI summary and sentiment analysis.',
      rateLimitPerMinute: 40,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'tone', type: 'string', required: false, description: 'concise or executive (default: concise)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/novamind-text-summarizer',
    httpMethod: 'POST',
    requestExample: 'curl -X POST "http://localhost:5000/api/gateway/v1/novamind-text-summarizer" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"text": "SmartPlace helps developers discover and manage APIs in one centralized hub."}\'',
    responseExample: {
      demoNotice: 'Simulated SmartPlace AI Gateway Response',
      summary: 'SmartPlace centralizes API discovery, key security, and analytics for developers.',
      sentiment: 'Positive',
      confidence: 0.94,
      keywords: ['SmartPlace', 'APIs', 'developers'],
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['ai', 'nlp', 'summarization', 'sentiment'],
  },
  {
    name: 'VisionTag Image Classifier API',
    slug: 'visiontag-image-classifier',
    shortDescription: 'Demonstration computer vision object labeling, scene detection, and OCR metadata preview.',
    description:
      'Sample demonstration Artificial Intelligence API simulating bounding labels, confidence scores, and dominant color extraction for image metadata workflows.',
    category: 'Artificial Intelligence',
    provider: 'PixelSense Demo AI',
    version: 'v1.5',
    rating: 4.6,
    ratingCount: 215,
    popularity: 790,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/visiontag-image-classifier',
    features: [
      'Simulated object label detection',
      'Confidence score ranking',
      'Dominant color palette extraction',
    ],
    documentation: {
      summary: 'Pass an image label or URL parameter to simulate vision tagging.',
      rateLimitPerMinute: 40,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'sample', type: 'string', required: false, description: 'Sample scene preset (workspace, street, product)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/visiontag-image-classifier?sample=workspace',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/visiontag-image-classifier?sample=workspace" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Vision Gateway Response',
      sample: 'workspace',
      labels: [
        { name: 'Laptop', confidence: 0.98 },
        { name: 'Monitor', confidence: 0.91 },
        { name: 'Coffee Mug', confidence: 0.84 },
      ],
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['ai', 'computer-vision', 'classification', 'ocr'],
  },
  {
    name: 'ShieldAuth OTP & Session API',
    slug: 'shieldauth-otp-session',
    shortDescription: 'Simulated one-time passcode verification, risk scoring, and token validation service.',
    description:
      'Sample demonstration Authentication API designed to simulate MFA OTP generation, session risk checks, and device trust scoring.',
    category: 'Authentication',
    provider: 'ShieldAuth Security Demo',
    version: 'v2.0',
    rating: 4.8,
    ratingCount: 389,
    popularity: 880,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/shieldauth-otp-session',
    features: [
      'Simulated 6-digit OTP challenge creation',
      'Device & IP anomaly risk score',
      'Configurable expiry TTL preview',
    ],
    documentation: {
      summary: 'Generate a simulated MFA OTP challenge payload for testing.',
      rateLimitPerMinute: 50,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'channel', type: 'string', required: false, description: 'email or sms (default: email)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/shieldauth-otp-session?channel=email',
    httpMethod: 'POST',
    requestExample: 'curl -X POST "http://localhost:5000/api/gateway/v1/shieldauth-otp-session" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"recipient": "dev@smartplace.demo", "channel": "email"}\'',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Auth Gateway Response',
      challengeId: 'otp_demo_7182',
      channel: 'email',
      expiresInSeconds: 300,
      riskScore: 'low',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['authentication', 'mfa', 'otp', 'security'],
  },
  {
    name: 'GlobalWire Tech Headlines API',
    slug: 'globalwire-tech-headlines',
    shortDescription: 'Demonstration curated technology, developer ecosystem, and startup news feed.',
    description:
      'Sample demonstration News API serving structured sample headlines, categories, author attributions, and reading-time estimates for news aggregators.',
    category: 'News',
    provider: 'GlobalWire Demo Media',
    version: 'v1.1',
    rating: 4.4,
    ratingCount: 164,
    popularity: 690,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/globalwire-tech-headlines',
    features: [
      'Topic-filtered demonstration news articles',
      'Estimated reading duration metadata',
      'Clean pagination-ready JSON array',
    ],
    documentation: {
      summary: 'Fetch simulated technology headlines filtered by topic.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'topic', type: 'string', required: false, description: 'ai, cloud, security, or web (default: cloud)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/globalwire-tech-headlines?topic=cloud',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/globalwire-tech-headlines?topic=cloud" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace News Gateway Response',
      topic: 'cloud',
      totalResults: 2,
      articles: [
        { title: 'API Gateways Adopt Standardized Key Telemetry', source: 'Demo Tech Daily', readMinutes: 4 },
      ],
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['news', 'headlines', 'media', 'tech'],
  },
  {
    name: 'FinPulse Market & FX Rates API',
    slug: 'finpulse-market-fx',
    shortDescription: 'Simulated foreign exchange rates, currency conversion, and market index snapshots.',
    description:
      'Sample demonstration Finance API offering deterministic sample exchange rates (USD, INR, EUR, GBP, JPY) and simulated equity index summaries.',
    category: 'Finance',
    provider: 'FinPulse Demo Analytics',
    version: 'v2.3',
    rating: 4.7,
    ratingCount: 298,
    popularity: 865,
    featured: true,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/finpulse-market-fx',
    features: [
      'Multi-currency conversion simulation',
      'Sample NIFTY / S&P / NASDAQ ticker summaries',
      'Timestamped rate snapshot metadata',
    ],
    documentation: {
      summary: 'Convert currencies using simulated demo FX rates.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'base', type: 'string', required: false, description: 'Base currency (default: USD)' },
        { name: 'target', type: 'string', required: false, description: 'Target currency (default: INR)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/finpulse-market-fx?base=USD&target=INR',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/finpulse-market-fx?base=USD&target=INR" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Finance Gateway Response',
      base: 'USD',
      target: 'INR',
      simulatedRate: 84.15,
      note: 'Demonstration data only — not live market quotes',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['finance', 'fx', 'currency', 'markets'],
  },
  {
    name: 'LedgerSync Expense Categorizer API',
    slug: 'ledgersync-expense-categorizer',
    shortDescription: 'Demonstration merchant transaction tagging, tax bucket classification, and receipt parsing.',
    description:
      'Sample demonstration Finance API for accounting dashboards that categorizes sample merchant descriptions into standard expense buckets.',
    category: 'Finance',
    provider: 'LedgerSync Demo Cloud',
    version: 'v1.0',
    rating: 4.3,
    ratingCount: 112,
    popularity: 540,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/ledgersync-expense-categorizer',
    features: [
      'Simulated merchant category mapping',
      'Tax deductibility hint flags',
      'Consistent JSON ledger schema',
    ],
    documentation: {
      summary: 'Send a sample merchant description to simulate expense categorization.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'merchant', type: 'string', required: false, description: 'Merchant name (default: CloudHost Pro)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/ledgersync-expense-categorizer?merchant=CloudHost',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/ledgersync-expense-categorizer?merchant=CloudHost" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Finance Gateway Response',
      merchant: 'CloudHost',
      category: 'Cloud Infrastructure & Hosting',
      taxDeductibleHint: true,
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['finance', 'accounting', 'expenses', 'ledger'],
  },
  {
    name: 'NotifyRelay Omnichannel API',
    slug: 'notifyrelay-omnichannel',
    shortDescription: 'Simulated transactional email, SMS, and push notification dispatch queue.',
    description:
      'Sample demonstration Communication API that simulates queueing transactional notifications and returning realistic delivery tracking IDs.',
    category: 'Communication',
    provider: 'NotifyRelay Demo',
    version: 'v1.8',
    rating: 4.6,
    ratingCount: 245,
    popularity: 775,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/notifyrelay-omnichannel',
    features: [
      'Simulated email, SMS, and push dispatch',
      'Template variable preview',
      'Message delivery tracking IDs',
    ],
    documentation: {
      summary: 'Trigger a simulated notification dispatch through the SmartPlace sandbox.',
      rateLimitPerMinute: 50,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'channel', type: 'string', required: false, description: 'email, sms, or push (default: email)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/notifyrelay-omnichannel',
    httpMethod: 'POST',
    requestExample: 'curl -X POST "http://localhost:5000/api/gateway/v1/notifyrelay-omnichannel" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"to": "user@example.com", "channel": "email", "subject": "Welcome"}\'',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Communication Gateway Response',
      messageId: 'msg_demo_44109',
      channel: 'email',
      status: 'queued_in_sandbox',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['communication', 'email', 'sms', 'notifications'],
  },
  {
    name: 'ChatBridge Webhook Echo API',
    slug: 'chatbridge-webhook-echo',
    shortDescription: 'Demonstration team messaging formatter and markdown card payload validator.',
    description:
      'Sample demonstration Communication API for validating team chat bot payloads, formatting markdown cards, and simulating channel delivery.',
    category: 'Communication',
    provider: 'ChatBridge Demo Labs',
    version: 'v1.2',
    rating: 4.4,
    ratingCount: 98,
    popularity: 510,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/chatbridge-webhook-echo',
    features: [
      'Payload schema validation',
      'Simulated channel post receipt',
      'Latency benchmark timing',
    ],
    documentation: {
      summary: 'Test formatted chat message payloads in a safe sandbox.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'room', type: 'string', required: false, description: 'Target demo channel (default: #engineering)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/chatbridge-webhook-echo?room=engineering',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/chatbridge-webhook-echo?room=engineering" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Communication Gateway Response',
      room: '#engineering',
      delivered: true,
      timestamp: '2026-11-25T15:00:00Z',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['communication', 'chat', 'webhooks', 'bots'],
  },
  {
    name: 'EduQuest Curriculum & Quiz API',
    slug: 'eduquest-curriculum-quiz',
    shortDescription: 'Demonstration computer science quiz bank, syllabus modules, and learning track API.',
    description:
      'Sample demonstration Education API delivering structured programming quiz questions, difficulty tiers, and topic explanations for ed-tech apps.',
    category: 'Education',
    provider: 'EduQuest Open Demo',
    version: 'v1.3',
    rating: 4.7,
    ratingCount: 187,
    popularity: 720,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/eduquest-curriculum-quiz',
    features: [
      'Topic-filtered CS & engineering quizzes',
      'Difficulty grading metadata',
      'Answer rationale included for study modes',
    ],
    documentation: {
      summary: 'Fetch sample developer quiz items by subject.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'subject', type: 'string', required: false, description: 'apis, databases, or security (default: apis)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/eduquest-curriculum-quiz?subject=apis',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/eduquest-curriculum-quiz?subject=apis" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Education Gateway Response',
      subject: 'apis',
      question: 'Which HTTP status code indicates an invalid or missing API key?',
      answer: '401 Unauthorized',
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['education', 'quiz', 'learning', 'edtech'],
  },
  {
    name: 'CampusTrack Course Catalog API',
    slug: 'campustrack-course-catalog',
    shortDescription: 'Simulated university course catalog, credit hours, and prerequisite graph data.',
    description:
      'Sample demonstration Education API providing structured academic course listings, prerequisite chains, and credit metadata.',
    category: 'Education',
    provider: 'CampusTrack Demo',
    version: 'v1.0',
    rating: 4.2,
    ratingCount: 74,
    popularity: 460,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/campustrack-course-catalog',
    features: [
      'Department & level filtering',
      'Prerequisite course IDs',
      'Credit weight metadata',
    ],
    documentation: {
      summary: 'Query sample academic courses by department.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'dept', type: 'string', required: false, description: 'CS or AI (default: CS)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/campustrack-course-catalog?dept=CS',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/campustrack-course-catalog?dept=CS" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Education Gateway Response',
      department: 'CS',
      courses: [
        { code: 'CS301', title: 'Distributed Systems & APIs', credits: 4 },
      ],
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['education', 'courses', 'university', 'catalog'],
  },
  {
    name: 'SocialPulse Trend Insights API',
    slug: 'socialpulse-trend-insights',
    shortDescription: 'Simulated social hashtag velocity, engagement ratios, and creator analytics feed.',
    description:
      'Sample demonstration Social Media API presenting simulated trending developer hashtags, engagement breakdowns, and audience growth snapshots.',
    category: 'Social Media',
    provider: 'SocialPulse Demo Metrics',
    version: 'v1.6',
    rating: 4.5,
    ratingCount: 204,
    popularity: 745,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/socialpulse-trend-insights',
    features: [
      'Simulated trending hashtag velocity',
      'Engagement rate calculation',
      'Category-based trend snapshots',
    ],
    documentation: {
      summary: 'Retrieve simulated social engagement trends by category.',
      rateLimitPerMinute: 50,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'niche', type: 'string', required: false, description: 'tech, design, or startups (default: tech)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/socialpulse-trend-insights?niche=tech',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/socialpulse-trend-insights?niche=tech" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Social Media Gateway Response',
      niche: 'tech',
      trendingTags: ['#APIFirst', '#FullStackDev', '#CloudNative'],
      engagementRatePercent: 4.8,
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['social', 'trends', 'analytics', 'hashtags'],
  },
  {
    name: 'AuthVault JWT Introspection API',
    slug: 'authvault-jwt-introspection',
    shortDescription: 'Simulated OAuth2 scope inspection, token claim decoder, and RBAC policy evaluator.',
    description:
      'Sample demonstration Authentication API for validating sample bearer scopes, testing role-based access rules, and inspecting claim payloads.',
    category: 'Authentication',
    provider: 'AuthVault Demo Security',
    version: 'v1.4',
    rating: 4.6,
    ratingCount: 159,
    popularity: 655,
    featured: false,
    isSampleDemo: true,
    baseUrl: '/api/gateway/v1/authvault-jwt-introspection',
    features: [
      'Simulated RBAC permission check',
      'Scope compliance verification',
      'Zero-trust claim audit summary',
    ],
    documentation: {
      summary: 'Simulate checking whether a token role permits a target action.',
      rateLimitPerMinute: 60,
      authHeader: 'x-api-key',
      queryParams: [
        { name: 'role', type: 'string', required: false, description: 'developer, editor, or admin (default: developer)' },
      ],
    },
    exampleEndpoint: '/api/gateway/v1/authvault-jwt-introspection?role=developer',
    httpMethod: 'GET',
    requestExample: 'curl -X GET "http://localhost:5000/api/gateway/v1/authvault-jwt-introspection?role=developer" \\\n  -H "x-api-key: YOUR_SMARTPLACE_API_KEY"',
    responseExample: {
      demoNotice: 'Simulated SmartPlace Auth Gateway Response',
      role: 'developer',
      active: true,
      scopes: ['apis:read', 'keys:manage', 'analytics:view'],
    },
    authRequirements: 'Required header: x-api-key: <YOUR_SMARTPLACE_API_KEY>',
    tags: ['authentication', 'rbac', 'jwt', 'oauth2'],
  },
];

async function seedSampleApis({ closeConnection = false } = {}) {
  let createdCount = 0;
  let updatedCount = 0;

  for (const item of sampleApis) {
    const existing = await API.findOne({ slug: item.slug });
    if (!existing) {
      await API.create(item);
      createdCount += 1;
    } else if (closeConnection) {
      await API.updateOne({ _id: existing._id }, { $set: item });
      updatedCount += 1;
    }
  }

  console.log(`[Seed] Sample APIs processed — created: ${createdCount}, updated: ${updatedCount}`);

  if (closeConnection) {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedSampleApis({ closeConnection: true });
      process.exit(0);
    } catch (error) {
      console.error('[Seed] Failed:', error);
      process.exit(1);
    }
  })();
}

module.exports = { sampleApis, seedSampleApis };
