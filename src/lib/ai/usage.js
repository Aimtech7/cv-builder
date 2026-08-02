import { AI_CONFIG } from "./config.js";
import { getUserSubscription } from "../billing/serverBilling.js";

// In-memory usage store (acts as tracking engine, synced with localStorage/session or user id)
const usageStore = new Map();
const rateLimitStore = new Map();

/**
 * Checks if a request exceeds rate limits (e.g., 15 requests per minute per identifier).
 */
export function checkRateLimit(identifier = "anonymous") {
  const adminEmail = (process.env.ADMIN_EMAIL || "austinemakwaka254@gmail.com").trim().toLowerCase();
  const normalizedId = (identifier || "").toString().trim().toLowerCase();

  // Admin account is never rate-limited
  if (
    normalizedId === adminEmail ||
    normalizedId.includes("austinemakwaka254@gmail.com") ||
    normalizedId === "admin"
  ) {
    return { allowed: true, remaining: 999 };
  }

  const now = Date.now();
  const windowMs = AI_CONFIG.rateLimit.windowMs;
  const maxRequests = AI_CONFIG.rateLimit.maxRequests;

  let record = rateLimitStore.get(identifier);
  if (!record || now - record.startTime > windowMs) {
    record = { startTime: now, count: 1 };
    rateLimitStore.set(identifier, record);
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetInMs: windowMs - (now - record.startTime) };
  }

  record.count += 1;
  return { allowed: true, remaining: maxRequests - record.count };
}

/**
 * Gets current usage count and limit for a user
 */
export function getUserQuotaStatus(userId = "default_user", explicitPlan = null) {
  const adminEmail = (process.env.ADMIN_EMAIL || "austinemakwaka254@gmail.com").trim().toLowerCase();
  const normalizedId = (userId || "").toString().trim().toLowerCase();
  const isAdmin =
    normalizedId === adminEmail ||
    normalizedId.includes("austinemakwaka254@gmail.com") ||
    normalizedId === "admin";

  if (isAdmin) {
    const userRecord = usageStore.get(userId) || { count: 0, history: [] };
    return {
      userId,
      plan: "PREMIUM",
      usedCount: userRecord.count,
      limit: 999999,
      remaining: 999999,
      isExceeded: false,
      isAdmin: true,
    };
  }

  let plan = explicitPlan;
  if (!plan) {
    try {
      const sub = getUserSubscription(userId);
      plan = (sub?.planId || "FREE").toUpperCase();
    } catch {
      plan = "FREE";
    }
  }

  const limit = AI_CONFIG.quotas[plan] || AI_CONFIG.quotas.FREE;
  const userRecord = usageStore.get(userId) || { count: 0, history: [] };

  return {
    userId,
    plan,
    usedCount: userRecord.count,
    limit,
    remaining: Math.max(0, limit - userRecord.count),
    isExceeded: userRecord.count >= limit,
  };
}

/**
 * Records an AI operation in the usage tracker
 */
export function recordAiUsage(userId = "default_user", featureName, modelName, tokenEstimate = 500, success = true) {
  let userRecord = usageStore.get(userId);
  if (!userRecord) {
    userRecord = { count: 0, history: [] };
    usageStore.set(userId, userRecord);
  }

  userRecord.count += 1;
  const entry = {
    feature: featureName,
    model: modelName,
    tokenEstimate,
    timestamp: new Date().toISOString(),
    success,
  };

  // Keep last 50 operation records (metadata only, no raw PII)
  userRecord.history.unshift(entry);
  if (userRecord.history.length > 50) {
    userRecord.history.pop();
  }

  return {
    usedCount: userRecord.count,
    entry,
  };
}
