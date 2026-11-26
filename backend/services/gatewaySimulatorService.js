/**
 * Generates deterministic, realistic demonstration responses for the SmartPlace
 * local API Gateway so users can test generated API keys end-to-end.
 */
function buildSimulatedGatewayResponse(api, req) {
  const query = req.query || {};
  const body = req.body || {};
  const timestamp = new Date().toISOString();

  const baseEnvelope = {
    gateway: 'SmartPlace API Gateway (Demo Sandbox)',
    isSampleDemo: Boolean(api.isSampleDemo),
    apiName: api.name,
    apiVersion: api.version,
    timestamp,
  };

  switch (api.slug) {
    case 'weather-pulse-forecast': {
      const city = query.city || 'Bengaluru';
      const units = query.units === 'imperial' ? 'imperial' : 'metric';
      return {
        ...baseEnvelope,
        data: {
          city,
          units,
          temperature: units === 'imperial' ? 76.3 : 24.6,
          unitLabel: units === 'imperial' ? '°F' : '°C',
          condition: 'Partly Cloudy',
          humidityPercent: 64,
          windSpeed: units === 'imperial' ? 8.8 : 14.2,
          aqi: 48,
        },
      };
    }

    case 'stormguard-climate-alerts': {
      const region = query.region || 'IN-KA';
      return {
        ...baseEnvelope,
        data: {
          region,
          alertLevel: 'Moderate',
          advisory: 'Scattered evening thunderstorms expected in coastal and metro corridors',
          precipitationMm: 18.4,
          validForHours: 12,
        },
      };
    }

    case 'payflow-sandbox-checkout': {
      const amount = Number(body.amount || query.amount || 499);
      const currency = String(body.currency || query.currency || 'INR').toUpperCase();
      return {
        ...baseEnvelope,
        data: {
          intentId: `pi_demo_${Math.floor(100000 + Math.random() * 900000)}`,
          amount,
          currency,
          platformFee: Number((amount * 0.02).toFixed(2)),
          status: 'requires_confirmation',
          sandboxMode: true,
        },
      };
    }

    case 'georoute-navigator': {
      const origin = query.origin || 'Bengaluru';
      const destination = query.destination || 'Mysuru';
      return {
        ...baseEnvelope,
        data: {
          origin,
          destination,
          distanceKm: 143.5,
          estimatedMinutes: 165,
          trafficStatus: 'Moderate',
        },
      };
    }

    case 'novamind-text-summarizer': {
      const text =
        body.text ||
        query.text ||
        'SmartPlace centralizes API discovery, key security, and analytics for developers.';
      const words = String(text).trim().split(/\s+/);
      return {
        ...baseEnvelope,
        data: {
          summary: words.slice(0, 16).join(' ') + (words.length > 16 ? '...' : ''),
          wordCount: words.length,
          sentiment: 'Positive',
          confidence: 0.94,
          keywords: words.filter((w) => w.length > 4).slice(0, 4),
        },
      };
    }

    case 'visiontag-image-classifier': {
      const sample = query.sample || 'workspace';
      return {
        ...baseEnvelope,
        data: {
          sample,
          labels: [
            { name: 'Laptop', confidence: 0.98 },
            { name: 'Monitor', confidence: 0.91 },
            { name: 'Coffee Mug', confidence: 0.84 },
          ],
        },
      };
    }

    case 'shieldauth-otp-session': {
      const channel = body.channel || query.channel || 'email';
      const recipient = body.recipient || 'developer@smartplace.demo';
      return {
        ...baseEnvelope,
        data: {
          challengeId: `otp_demo_${Math.floor(1000 + Math.random() * 9000)}`,
          recipient,
          channel,
          expiresInSeconds: 300,
          riskScore: 'low',
        },
      };
    }

    case 'globalwire-tech-headlines': {
      const topic = query.topic || 'cloud';
      return {
        ...baseEnvelope,
        data: {
          topic,
          totalResults: 2,
          articles: [
            {
              title: 'API Gateways Adopt Standardized Key Telemetry',
              source: 'Demo Tech Daily',
              readMinutes: 4,
            },
            {
              title: 'Developer Portals Streamline Multi-Service Authentication',
              source: 'Cloud Architecture Digest',
              readMinutes: 5,
            },
          ],
        },
      };
    }

    case 'finpulse-market-fx': {
      const base = String(query.base || 'USD').toUpperCase();
      const target = String(query.target || 'INR').toUpperCase();
      const rateTable = { 'USD:INR': 84.15, 'EUR:USD': 1.08, 'USD:EUR': 0.92, 'GBP:INR': 106.4 };
      const simulatedRate = rateTable[`${base}:${target}`] || 1.25;
      return {
        ...baseEnvelope,
        data: {
          base,
          target,
          simulatedRate,
          note: 'Demonstration values only — not live financial quotes',
        },
      };
    }

    case 'ledgersync-expense-categorizer': {
      const merchant = query.merchant || 'CloudHost Pro';
      return {
        ...baseEnvelope,
        data: {
          merchant,
          category: 'Cloud Infrastructure & Hosting',
          taxDeductibleHint: true,
        },
      };
    }

    case 'notifyrelay-omnichannel': {
      const channel = body.channel || query.channel || 'email';
      const to = body.to || 'user@example.com';
      return {
        ...baseEnvelope,
        data: {
          messageId: `msg_demo_${Math.floor(10000 + Math.random() * 90000)}`,
          to,
          channel,
          status: 'queued_in_sandbox',
        },
      };
    }

    case 'chatbridge-webhook-echo': {
      const room = query.room || '#engineering';
      return {
        ...baseEnvelope,
        data: {
          room: room.startsWith('#') ? room : `#${room}`,
          delivered: true,
          echoPayload: body && Object.keys(body).length ? body : { message: 'Hello from SmartPlace!' },
        },
      };
    }

    case 'eduquest-curriculum-quiz': {
      const subject = query.subject || 'apis';
      return {
        ...baseEnvelope,
        data: {
          subject,
          question: 'Which HTTP status code indicates an invalid or missing API key?',
          options: ['200 OK', '401 Unauthorized', '404 Not Found', '500 Server Error'],
          answer: '401 Unauthorized',
        },
      };
    }

    case 'campustrack-course-catalog': {
      const dept = query.dept || 'CS';
      return {
        ...baseEnvelope,
        data: {
          department: dept,
          courses: [
            { code: `${dept}301`, title: 'Distributed Systems & APIs', credits: 4 },
            { code: `${dept}402`, title: 'Cloud Security & Identity', credits: 3 },
          ],
        },
      };
    }

    case 'socialpulse-trend-insights': {
      const niche = query.niche || 'tech';
      return {
        ...baseEnvelope,
        data: {
          niche,
          trendingTags: ['#APIFirst', '#FullStackDev', '#CloudNative'],
          engagementRatePercent: 4.8,
        },
      };
    }

    case 'authvault-jwt-introspection': {
      const role = query.role || 'developer';
      return {
        ...baseEnvelope,
        data: {
          role,
          active: true,
          scopes: ['apis:read', 'keys:manage', 'analytics:view'],
        },
      };
    }

    default:
      return {
        ...baseEnvelope,
        data: api.responseExample || {
          status: 'ok',
          message: `Simulated response from ${api.name}`,
          receivedQuery: query,
        },
      };
  }
}

module.exports = {
  buildSimulatedGatewayResponse,
};
