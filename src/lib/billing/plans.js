/**
 * Centralized SaaS Plan Catalog & Pricing Model (Phase 5 Monetization)
 * Currency: KES (Kenyan Shilling)
 */

export const CURRENCY = "KES";

export const PLAN_CONFIG = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Essential tools for building your initial professional resume.",
    priceMonthly: 0,
    priceYearly: 0,
    maxResumes: 3,
    aiQuotaMonthly: 10,
    allowPremiumTemplates: false,
    canUseAtsScoring: false,
    canUseCareerTools: false, // Phase 6 reserved
    badge: "Free Tier",
    badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    features: [
      "Up to 3 Active Resumes",
      "Access to 9 Core Templates",
      "10 AI Operations / month",
      "Standard PDF & Live Share",
      "Basic Rich-Text Formatting",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "For active job seekers needing AI optimization & tailored applications.",
    priceMonthly: 499,
    priceYearly: 4990, // ~17% discount (2 months free)
    maxResumes: 25,
    aiQuotaMonthly: 100,
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
    badge: "Most Popular",
    badgeColor: "bg-primary text-white",
    features: [
      "Up to 25 Active Resumes",
      "Access to ALL Templates (Free & Premium)",
      "100 AI Operations / month",
      "Full AI Resume Tailoring & ATS Checker",
      "AI Experience & Summary Enhancer",
      "Priority PDF Export",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    tagline: "Maximum power, unlimited resumes, and highest AI allocation.",
    priceMonthly: 999,
    priceYearly: 9990, // ~17% discount
    maxResumes: 999, // Unlimited
    aiQuotaMonthly: 1000,
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
    badge: "Executive",
    badgeColor: "bg-purple-600 text-white dark:bg-purple-500",
    features: [
      "Unlimited Active Resumes",
      "Access to ALL Premium & Executive Templates",
      "1,000 AI Operations / month",
      "Executive Content Optimization & Reviewer",
      "Unlimited AI Job Matching & Skill Gap Analysis",
      "Dedicated High-Speed AI Processing",
    ],
  },
};

/**
 * Format money in KES
 */
export function formatCurrency(amount, currency = CURRENCY) {
  if (typeof amount !== "number") amount = Number(amount) || 0;
  return `${currency} ${amount.toLocaleString("en-KE")}`;
}

/**
 * Helper to get plan details by planId safely
 */
export function getPlanConfig(planId) {
  const normalized = (planId || "free").toLowerCase();
  return PLAN_CONFIG[normalized] || PLAN_CONFIG.free;
}
