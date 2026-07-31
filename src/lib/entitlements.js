/**
 * Feature Entitlement Architecture for Phase 1 (Extensible for Phase 5 Monetization)
 */

export const TIER_LIMITS = {
  FREE: {
    maxResumes: 5,
    aiSummaryGenerationsPerDay: 10,
    allowedTemplates: ["default", "modern"],
    canExportPdf: true,
    canUseAtsScoring: false, // Phase 4
    canUseCareerTools: false, // Phase 6
  },
  PRO: {
    maxResumes: 25,
    aiSummaryGenerationsPerDay: 100,
    allowedTemplates: ["all"],
    canExportPdf: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
  },
  PREMIUM: {
    maxResumes: 999,
    aiSummaryGenerationsPerDay: 999,
    allowedTemplates: ["all"],
    canExportPdf: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
  },
};

/**
 * Check if user has permission / entitlement for a given feature key
 * @param {Object} user - Application user record
 * @param {string} featureKey - e.g., 'CREATE_RESUME', 'AI_SUMMARY', 'ATS_ANALYSIS', 'PREMIUM_TEMPLATE'
 * @param {Object} context - Optional context (e.g. current resume count)
 */
export function canUseFeature(user, featureKey, context = {}) {
  const tier = user?.subscriptionTier || "FREE";
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.FREE;

  switch (featureKey) {
    case "CREATE_RESUME":
      if (typeof context.currentResumeCount === "number") {
        return context.currentResumeCount < limits.maxResumes;
      }
      return true;

    case "AI_SUMMARY":
      return true;

    case "ATS_ANALYSIS":
      return limits.canUseAtsScoring;

    case "CAREER_TOOLS":
      return limits.canUseCareerTools;

    case "PREMIUM_TEMPLATES":
      return limits.allowedTemplates.includes("all");

    default:
      return true;
  }
}

export function getUserPlanName(user) {
  return user?.subscriptionTier || "Free Plan";
}
