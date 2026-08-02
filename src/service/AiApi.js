import axios from "axios";

/**
 * Client-side API Service for Phase 4 AI Endpoints
 */
export const AiApi = {
  async generateSummary(resumeData, targetJobTitle = "", userId = "default_user") {
    const res = await axios.post("/api/ai/generate-summary", { resumeData, targetJobTitle, userId });
    return res.data?.data;
  },

  async improveExperience(positionTitle, companyName, workSummary, userId = "default_user") {
    const res = await axios.post("/api/ai/improve-experience", { positionTitle, companyName, workSummary, userId });
    return res.data?.data;
  },

  async generateBullets(jobTitle, company, rawDetails, userId = "default_user") {
    const res = await axios.post("/api/ai/generate-bullets", { jobTitle, company, rawDetails, userId });
    return res.data?.data;
  },

  async enhanceProject(projectName, role, techStack, description, userId = "default_user") {
    const res = await axios.post("/api/ai/enhance-project", { projectName, role, techStack, description, userId });
    return res.data?.data;
  },

  async improveText(text, actionType = "improve", userId = "default_user") {
    const res = await axios.post("/api/ai/improve-text", { text, actionType, userId });
    return res.data?.data?.improvedText || text;
  },

  async rewriteBullet(text, style = "impact", jobTitle = "", company = "", userId = "default_user") {
    const res = await axios.post("/api/ai/rewrite-bullet", { text, style, jobTitle, company, userId });
    return res.data?.data;
  },

  async suggestSkills(resumeData, jobDescription = "", userId = "default_user") {
    const res = await axios.post("/api/ai/suggest-skills", { resumeData, jobDescription, userId });
    return res.data?.data;
  },

  async reviewResume(resumeData, userId = "default_user") {
    const res = await axios.post("/api/ai/review-resume", { resumeData, userId });
    return res.data?.data;
  },

  async analyzeJob(jobDescription, userId = "default_user") {
    const res = await axios.post("/api/ai/analyze-job", { jobDescription, userId });
    return res.data?.data;
  },

  async matchJob(resumeData, jobDescription, userId = "default_user") {
    const res = await axios.post("/api/ai/match-job", { resumeData, jobDescription, userId });
    return res.data?.data;
  },

  async analyzeATS(resumeData, jobDescription = "", userId = "default_user") {
    const res = await axios.post("/api/ai/ats-analysis", { resumeData, jobDescription, userId });
    return res.data?.data;
  },

  async analyzeSkillGap(resumeData, jobDescription, userId = "default_user") {
    const res = await axios.post("/api/ai/skill-gap", { resumeData, jobDescription, userId });
    return res.data?.data;
  },

  async tailorResume(resumeData, jobDescription, userId = "default_user") {
    const res = await axios.post("/api/ai/tailor-resume", { resumeData, jobDescription, userId });
    return res.data?.data;
  },

  async scrapeLinkedInUrl(url, userId = "default_user") {
    const res = await axios.post("/api/ai/scrape-linkedin-url", { url, userId });
    return res.data?.data;
  },

  async getUsage(userId = "default_user") {
    const res = await axios.get(`/api/ai/usage?userId=${encodeURIComponent(userId)}`);
    return res.data?.data;
  }
};

export default AiApi;
