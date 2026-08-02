/**
 * Centralized SaaS Plan Catalog & Pricing Model (Phase 5 Monetization)
 * Currency: KES (Kenyan Shilling)
 */

export const CURRENCY = "KES";

export const PLAN_CONFIG = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Basic Resume Builder with essential tools for all professions.",
    priceMonthly: 0,
    priceYearly: 0,
    maxResumes: 3,
    aiQuotaMonthly: 10,
    allowPremiumTemplates: false,
    canUseAtsScoring: false,
    canUseCareerTools: false,
    badge: "Free Tier",
    badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    features: [
      "Up to 3 Active Resumes",
      "Basic Resume Builder & Core Templates",
      "10 AI Operations / month",
      "Limited Resume Imports & Public Link",
      "Standard PDF Download",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "Comprehensive career tools for active job seekers across all professions.",
    priceMonthly: 150,
    priceYearly: 1500, // ~17% discount (10 months price)
    maxResumes: 999, // Unlimited
    aiQuotaMonthly: 250,
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
    badge: "Most Popular",
    badgeColor: "bg-primary text-white",
    features: [
      "Unlimited Resumes & Cover Letters",
      "Access to ALL Professional Templates",
      "250 AI Operations / month",
      "Resume Import & Translation",
      "Portfolio Generator & Public Links",
      "AI Career Coach & Job Tracker",
      "Interview Prep & Email Generator",
      "Follow-Up & Cover Letter Builder",
      "GitHub & Professional Integration",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    tagline: "Unlimited AI, Recruiter Simulator, Salary Intelligence, and International Assistant.",
    priceMonthly: 300,
    priceYearly: 3000, // ~17% discount
    maxResumes: 999, // Unlimited
    aiQuotaMonthly: 10000, // Unlimited AI
    allowPremiumTemplates: true,
    canUseAtsScoring: true,
    canUseCareerTools: true,
    badge: "Executive & All-Access",
    badgeColor: "bg-purple-600 text-white dark:bg-purple-500",
    features: [
      "Everything in PRO + Unlimited AI",
      "Premium Portfolio Templates & Marketplace",
      "AI Recruiter Simulator",
      "Salary Intelligence & Industry Data",
      "International Resume Assistant",
      "Advanced Video & Voice Interview Simulator",
      "Career Vault Storage & Certifications",
      "Priority High-Speed AI Processing",
      "Future Employer & Marketplace Access",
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
