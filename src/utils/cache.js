// ============================================================
// In-Memory Cache Service with TTL (Time-To-Live)
// Used to cache expensive computations like /summary
// ============================================================

const NodeCache = require('node-cache');

// stdTTL: default TTL in seconds (10 minutes)
// checkperiod: interval to auto-delete expired entries (2 minutes)
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

/**
 * Get a value from cache
 * @param {string} key
 * @returns {*} cached value or undefined
 */
const get = (key) => {
  const value = cache.get(key);
  if (value !== undefined) {
    console.log(`[Cache] HIT: ${key}`);
    return value;
  }
  console.log(`[Cache] MISS: ${key}`);
  return undefined;
};

/**
 * Set a value in cache with optional custom TTL
 * @param {string} key
 * @param {*} value
 * @param {number} [ttl] - TTL in seconds (overrides default)
 */
const set = (key, value, ttl) => {
  if (ttl) {
    cache.set(key, value, ttl);
  } else {
    cache.set(key, value);
  }
  console.log(`[Cache] SET: ${key} (TTL: ${ttl || 600}s)`);
};

/**
 * Delete a specific key from cache
 * @param {string} key
 */
const del = (key) => {
  cache.del(key);
  console.log(`[Cache] DEL: ${key}`);
};

/**
 * Invalidate all keys matching a pattern prefix
 * @param {string} prefix - Key prefix to match (e.g., 'summary_')
 */
const invalidateByPrefix = (prefix) => {
  const keys = cache.keys();
  const matchingKeys = keys.filter((key) => key.startsWith(prefix));
  if (matchingKeys.length > 0) {
    cache.del(matchingKeys);
    console.log(`[Cache] INVALIDATED ${matchingKeys.length} keys with prefix: ${prefix}`);
  }
};

/**
 * Flush all cached data
 */
const flush = () => {
  cache.flushAll();
  console.log('[Cache] FLUSHED all entries');
};

/**
 * Get cache statistics
 * @returns {object} hits, misses, keys count
 */
const getStats = () => {
  return cache.getStats();
};

module.exports = {
  get,
  set,
  del,
  invalidateByPrefix,
  flush,
  getStats,
};
