// Data service for scraping platform metrics (MVP).
// Targets are persisted per-user in localStorage; other metrics remain
// simulated until a real backend is connected.

const TARGETS_KEY = 'scrapehub_targets';

const DEFAULT_TARGETS = [
  { id: '1', name: 'E-commerce Site A', url: 'shop-example.com', status: 'active' },
  { id: '2', name: 'News Portal B', url: 'news-portal.com', status: 'active' },
  { id: '3', name: 'Social Platform C', url: 'social-net.com', status: 'warning' },
  { id: '4', name: 'Forum D', url: 'community-forum.com', status: 'active' },
  { id: '5', name: 'Marketplace E', url: 'market-place.com', status: 'error' },
  { id: '6', name: 'Blog Network F', url: 'blog-network.com', status: 'active' },
];

const HOST_REGEX = /^(https?:\/\/)?([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(\/\S*)?$/i;

export const isValidTargetUrl = (url) =>
  typeof url === 'string' && HOST_REGEX.test(url.trim());

const targetsKeyFor = (userId) => `${TARGETS_KEY}_${userId || 'anon'}`;

const loadTargets = (userId) => {
  try {
    const raw = localStorage.getItem(targetsKeyFor(userId));
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to defaults */
  }
  saveTargets(userId, DEFAULT_TARGETS);
  return [...DEFAULT_TARGETS];
};

const saveTargets = (userId, targets) => {
  localStorage.setItem(targetsKeyFor(userId), JSON.stringify(targets));
};

const withSimulatedMetrics = (target) => ({
  ...target,
  requests: target.requests ?? Math.floor(Math.random() * 3000) + 500,
  successRate: target.successRate ?? (Math.random() * 15 + 85).toFixed(2),
  avgResponseTime: target.avgResponseTime ?? (Math.random() * 2 + 0.5).toFixed(2),
  lastScrape: target.lastScrape ?? new Date(Date.now() - Math.random() * 3600000).toISOString(),
});

export const scrapingDataService = {
  // Get dashboard overview data
  async getDashboardData() {
    await new Promise((resolve) => setTimeout(resolve, 600));
    
    return {
      totalRequests: 15847,
      successfulScrapes: 14923,
      failedScrapes: 924,
      successRate: 94.17,
      dataPoints: 2847563,
      activeTargets: 47,
    };
  },

  // Get market data over time
  async getMarketData(timeframe = '7d') {
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const now = new Date();
    const data = [];
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 24;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        requests: Math.floor(Math.random() * 2000) + 1500,
        success: Math.floor(Math.random() * 1800) + 1400,
        failed: Math.floor(Math.random() * 200) + 50,
        dataPoints: Math.floor(Math.random() * 50000) + 30000,
      });
    }
    
    return data;
  },

  // Get target websites performance (persisted per user + simulated metrics)
  async getTargetPerformance(userId) {
    await new Promise((resolve) => setTimeout(resolve, 500));

    return loadTargets(userId).map(withSimulatedMetrics);
  },

  // Create a new scraping target
  async createTarget(userId, { name, url }) {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const trimmedUrl = (url || '').trim().toLowerCase();
    if (!name || name.trim().length < 2) {
      throw new Error('Target name must be at least 2 characters');
    }
    if (!isValidTargetUrl(trimmedUrl)) {
      throw new Error('Please enter a valid domain or URL (e.g. example.com)');
    }

    const targets = loadTargets(userId);
    if (targets.some((t) => t.url.toLowerCase() === trimmedUrl)) {
      throw new Error('A target with this URL already exists');
    }

    const newTarget = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: name.trim(),
      url: trimmedUrl.replace(/^https?:\/\//, ''),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    targets.push(newTarget);
    saveTargets(userId, targets);
    return withSimulatedMetrics(newTarget);
  },

  // Delete a scraping target
  async deleteTarget(userId, targetId) {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const targets = loadTargets(userId);
    const next = targets.filter((t) => t.id !== targetId);
    if (next.length === targets.length) {
      throw new Error('Target not found');
    }
    saveTargets(userId, next);
    return true;
  },

  // Trigger a (simulated) scrape for one target and refresh its stats
  async runScrape(userId, targetId) {
    await new Promise((resolve) => setTimeout(resolve, 900));

    const targets = loadTargets(userId);
    const idx = targets.findIndex((t) => t.id === targetId);
    if (idx === -1) throw new Error('Target not found');

    targets[idx] = {
      ...targets[idx],
      lastScrape: new Date().toISOString(),
      status: Math.random() > 0.2 ? 'active' : 'warning',
    };
    saveTargets(userId, targets);
    return withSimulatedMetrics(targets[idx]);
  },

  // Get scraping errors
  async getRecentErrors() {
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const errors = [
      { id: 1, type: 'Timeout', target: 'shop-example.com', message: 'Request timeout after 30s', timestamp: new Date(Date.now() - 300000).toISOString() },
      { id: 2, type: 'CAPTCHA', target: 'social-net.com', message: 'CAPTCHA detected', timestamp: new Date(Date.now() - 600000).toISOString() },
      { id: 3, type: 'Blocked', target: 'market-place.com', message: 'IP blocked by target server', timestamp: new Date(Date.now() - 900000).toISOString() },
      { id: 4, type: 'Parse Error', target: 'news-portal.com', message: 'Failed to parse HTML structure', timestamp: new Date(Date.now() - 1200000).toISOString() },
      { id: 5, type: 'Timeout', target: 'market-place.com', message: 'Request timeout after 30s', timestamp: new Date(Date.now() - 1500000).toISOString() },
    ];
    
    return errors;
  },

  // Get data categories distribution
  async getDataCategories() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return [
      { name: 'Products', value: 45000, color: '#8b5cf6' },
      { name: 'Prices', value: 38000, color: '#06b6d4' },
      { name: 'Reviews', value: 32000, color: '#10b981' },
      { name: 'Articles', value: 28000, color: '#f59e0b' },
      { name: 'Profiles', value: 22000, color: '#ec4899' },
      { name: 'Other', value: 15000, color: '#6366f1' },
    ];
  },
};
