// Centralized AI Configuration
export const AI_CONFIG = {
  // Model settings (can be overridden by environment variables)
  textModel: process.env.AI_TEXT_MODEL || "gemini-3.6-flash",
  analysisModel: process.env.AI_ANALYSIS_MODEL || "gemini-3.6-flash",
  fallbackModel: "gemini-2.5-flash",

  // Max input length limits to prevent abuse and excessive token cost
  maxLengths: {
    jobDescription: 10000,
    resumeText: 15000,
    userPrompt: 3000,
    sectionText: 4000,
  },

  // Quotas per plan tier (operations per billing cycle / period)
  quotas: {
    FREE: 25,
    PRO: 250,
    PREMIUM: 1000,
  },

  // Rate limits (requests per window)
  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 15, // max 15 requests per minute per user/IP
  },

  // Feature names
  features: {
    SUMMARY_GENERATE: "summary_generate",
    EXPERIENCE_IMPROVE: "experience_improve",
    BULLETS_GENERATE: "bullets_generate",
    SKILLS_SUGGEST: "skills_suggest",
    PROJECT_ENHANCE: "project_enhance",
    TEXT_IMPROVE: "text_improve",
    RESUME_REVIEW: "resume_review",
    JOB_ANALYZE: "job_analyze",
    JOB_MATCH: "job_match",
    ATS_ANALYZE: "ats_analyze",
    SKILL_GAP: "skill_gap",
    RESUME_TAILOR: "resume_tailor",
  },
};
