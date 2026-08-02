import { PLAN_CONFIG, getPlanConfig } from "./billing/plans.js";
import { getTemplateById } from "../templates/registry.js";

/**
 * Feature Entitlement Architecture (Phase 5 SaaS Monetization)
 * Centralizes all client-side and server-side feature access decisions based on authoritative plan tiers.
 */

export const TIER_LIMITS = {
  FREE: {
    maxResumes: PLAN_CONFIG.free.maxResumes,
    aiQuotaMonthly: PLAN_CONFIG.free.aiQuotaMonthly,
    allowPremiumTemplates: false,
    canUseAtsScoring: false,
    canUseCareerTools: false,
  },
  PRO: {
    maxResumes: PLAN_CONFIG.pro.maxResumes,
    aiQuotaMonthly: PLAN_CONFIG.pro.aiQuotaMonthly,
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
  },
  PREMIUM: {
    maxResumes: PLAN_CONFIG.premium.maxResumes,
    aiQuotaMonthly: PLAN_CONFIG.premium.aiQuotaMonthly,
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
  },
};

/**
 * Check if a given user object or identifier belongs to a platform administrator
 */
export function isUserAdmin(user) {
  if (!user) return false;
  if (user.isAdmin || user.role === "admin" || user.planId === "admin") return true;

  const email = (
    user.primaryEmailAddress?.emailAddress ||
    user.email ||
    user.userEmail ||
    (typeof user === "string" ? user : "")
  )
    .toString()
    .trim()
    .toLowerCase();

  const adminEmail = (import.meta.env?.VITE_ADMIN_EMAIL || "austinemakwaka254@gmail.com").trim().toLowerCase();
  return Boolean(email && (email === adminEmail || email.includes("austinemakwaka254@gmail.com")));
}

/**
 * Normalizes user plan tier string to uppercase ('FREE' | 'PRO' | 'PREMIUM')
 */
export function getUserPlanTier(user) {
  if (isUserAdmin(user)) {
    return "PREMIUM";
  }
  const tier = user?.subscriptionTier || user?.planId || user?.plan || "FREE";
  return String(tier).toUpperCase();
}

/**
 * Display name for user plan
 */
export function getUserPlanName(user) {
  if (isUserAdmin(user)) {
    return "Administrator (Premium Unlimited)";
  }
  const tier = getUserPlanTier(user);
  const config = getPlanConfig(tier.toLowerCase());
  return `${config.name} Plan`;
}

/**
 * Check if user can create a new resume based on active plan limits
 */
export function canCreateResume(user, currentResumeCount = 0) {
  if (isUserAdmin(user)) return true;
  const tier = getUserPlanTier(user);
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.FREE;
  return currentResumeCount < limits.maxResumes;
}

/**
 * Check if user can apply a template
 */
export function canUseTemplate(user, templateId) {
  if (isUserAdmin(user)) return true;
  if (!templateId) return true;
  const template = typeof templateId === "string" ? getTemplateById(templateId) : templateId;
  if (!template || !template.isPremium) return true;

  const tier = getUserPlanTier(user);
  return tier === "PRO" || tier === "PREMIUM";
}

/**
 * Check if user can execute an AI operation
 */
export function canUseAI(user, currentAiCount = 0) {
  if (isUserAdmin(user)) return true;
  const tier = getUserPlanTier(user);
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.FREE;
  return currentAiCount < limits.aiQuotaMonthly;
}

/**
 * Check usage limit for a specific metric
 */
export function checkUsageLimit(user, metricKey, currentCount = 0) {
  if (isUserAdmin(user)) return true;
  const tier = getUserPlanTier(user);
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.FREE;

  if (metricKey === "resumes" || metricKey === "maxResumes") {
    return currentCount < limits.maxResumes;
  }
  if (metricKey === "aiQuota" || metricKey === "aiQuotaMonthly") {
    return currentCount < limits.aiQuotaMonthly;
  }
  return true;
}

/**
 * Record usage stub function
 */
export function recordUsage(user, metricKey, amount = 1) {
  // Client-side tracking or logging helper
  console.log(`[Usage Recorded] ${metricKey}: +${amount} for tier ${getUserPlanTier(user)}`);
  return true;
}

/**
 * Check general entitlement for a feature key
 */
export function canUseFeature(user, featureKey, context = {}) {
  if (isUserAdmin(user)) return true;

  const tier = getUserPlanTier(user);
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.FREE;

  switch (featureKey) {
    case "CREATE_RESUME":
      return canCreateResume(user, context.currentResumeCount || 0);

    case "PREMIUM_TEMPLATES":
      return limits.allowPremiumTemplates;

    case "APPLY_TEMPLATE":
      return canUseTemplate(user, context.templateId || context.template);

    case "ATS_ANALYSIS":
    case "ATS_CHECKER":
      return limits.canUseAtsScoring;

    case "AI_OPERATION":
      return canUseAI(user, context.currentAiCount || 0);

    case "CAREER_TOOLS":
      return limits.canUseCareerTools;

    default:
      return true;
  }
}
