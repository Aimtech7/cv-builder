import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { AIService } from "./src/lib/ai/service.js";
import { getUserQuotaStatus } from "./src/lib/ai/usage.js";
import { PLAN_CONFIG } from "./src/lib/billing/plans.js";
import {
  getUserSubscription,
  getUserPayments,
  initializeTransaction,
  verifyTransaction,
  processPaystackWebhook,
  cancelUserSubscription,
} from "./src/lib/billing/serverBilling.js";
import {
  getUserApplications,
  getApplicationById,
  saveApplication,
  deleteApplication,
  getUserCoverLetters,
  getCoverLetterById,
  saveCoverLetter,
  deleteCoverLetter,
  getUserInterviewPreps,
  getInterviewPrepById,
  saveInterviewPrep,
  deleteInterviewPrep,
  getCareerProfile,
  saveCareerProfile,
  getUserActivities,
  logCareerActivity,
} from "./src/lib/career/serverCareer.js";

let currentDirname = process.cwd();
try {
  if (import.meta?.url) {
    const currentFilename = fileURLToPath(import.meta.url);
    currentDirname = path.dirname(currentFilename);
  }
} catch {
  currentDirname = process.cwd();
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Server-Side Paystack SaaS Billing Endpoints (Phase 5)

app.get("/api/billing/plans", (req, res) => {
  return res.json({ success: true, plans: PLAN_CONFIG });
});

app.get("/api/billing/subscription", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const subscription = getUserSubscription(userId);
  return res.json({ success: true, subscription });
});

app.post("/api/billing/initialize", async (req, res) => {
  try {
    const { userId, userEmail, planId, billingInterval } = req.body;
    const result = await initializeTransaction({ userId, userEmail, planId, billingInterval });
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/billing/initialize error:", err);
    return res.status(400).json({ success: false, error: err.message || "Failed to initialize payment" });
  }
});

app.post("/api/billing/verify", async (req, res) => {
  try {
    const { reference, userId } = req.body;
    const result = await verifyTransaction({ reference, userId });
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/billing/verify error:", err);
    return res.status(400).json({ success: false, error: err.message || "Failed to verify payment" });
  }
});

app.get("/api/billing/payments", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const payments = getUserPayments(userId);
  return res.json({ success: true, payments });
});

app.post("/api/billing/cancel", (req, res) => {
  try {
    const { userId } = req.body;
    const subscription = cancelUserSubscription(userId || "default_user");
    return res.json({ success: true, subscription });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message || "Failed to cancel subscription" });
  }
});

app.post("/api/billing/webhook", async (req, res) => {
  try {
    const signature = req.headers["x-paystack-signature"] as string;
    const result = await processPaystackWebhook(req.body, signature);
    return res.json({ status: "success", result });
  } catch (err) {
    console.error("Paystack webhook error:", err);
    return res.status(400).send(err.message || "Webhook verification failed");
  }
});

// Comprehensive Server-Side AI Endpoints (Phase 4)

app.post("/api/ai/generate-summary", async (req, res) => {
  try {
    const { resumeData, targetJobTitle, userId } = req.body;
    const result = await AIService.generateSummary(resumeData, targetJobTitle, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-summary error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate summary" });
  }
});

app.post("/api/ai/improve-experience", async (req, res) => {
  try {
    const { positionTitle, companyName, workSummary, userId } = req.body;
    const result = await AIService.improveExperience(positionTitle, companyName, workSummary, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/improve-experience error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to enhance experience" });
  }
});

app.post("/api/ai/generate-bullets", async (req, res) => {
  try {
    const { jobTitle, company, rawDetails, userId } = req.body;
    const result = await AIService.generateBullets(jobTitle, company, rawDetails, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-bullets error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate bullet points" });
  }
});

app.post("/api/ai/enhance-project", async (req, res) => {
  try {
    const { projectName, role, techStack, description, userId } = req.body;
    const result = await AIService.enhanceProject(projectName, role, techStack, description, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/enhance-project error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to enhance project description" });
  }
});

app.post("/api/ai/improve-text", async (req, res) => {
  try {
    const { text, actionType, userId } = req.body;
    const result = await AIService.improveText(text, actionType, userId || "default_user");
    return res.json({ success: true, data: { improvedText: result } });
  } catch (err) {
    console.error("API /api/ai/improve-text error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to improve text" });
  }
});

app.post("/api/ai/rewrite-bullet", async (req, res) => {
  try {
    const { text, style, jobTitle, company, userId } = req.body;
    const result = await AIService.rewriteBullets({ text, style, jobTitle, company }, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/rewrite-bullet error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to rewrite bullet description" });
  }
});

app.post("/api/ai/suggest-skills", async (req, res) => {
  try {
    const { resumeData, jobDescription, userId } = req.body;
    const result = await AIService.suggestSkills(resumeData, jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/suggest-skills error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to suggest skills" });
  }
});

app.post("/api/ai/review-resume", async (req, res) => {
  try {
    const { resumeData, userId } = req.body;
    const result = await AIService.reviewResume(resumeData, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/review-resume error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to review resume" });
  }
});

app.post("/api/ai/analyze-job", async (req, res) => {
  try {
    const { jobDescription, userId } = req.body;
    const result = await AIService.analyzeJob(jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/analyze-job error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to analyze job description" });
  }
});

app.post("/api/ai/match-job", async (req, res) => {
  try {
    const { resumeData, jobDescription, userId } = req.body;
    const result = await AIService.matchResumeToJob(resumeData, jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/match-job error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to match resume to job" });
  }
});

app.post("/api/ai/ats-analysis", async (req, res) => {
  try {
    const { resumeData, jobDescription, userId } = req.body;
    const result = await AIService.analyzeATS(resumeData, jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/ats-analysis error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to execute ATS analysis" });
  }
});

app.post("/api/ai/skill-gap", async (req, res) => {
  try {
    const { resumeData, jobDescription, userId } = req.body;
    const result = await AIService.analyzeSkillGap(resumeData, jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/skill-gap error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to perform skill gap analysis" });
  }
});

app.post("/api/ai/tailor-resume", async (req, res) => {
  try {
    const { resumeData, jobDescription, userId } = req.body;
    const result = await AIService.tailorResume(resumeData, jobDescription, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/tailor-resume error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate tailored resume suggestions" });
  }
});

app.get("/api/ai/usage", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const quota = getUserQuotaStatus(userId);
  return res.json({ success: true, data: quota });
});

app.post("/api/ai/generate-cover-letter", async (req, res) => {
  try {
    const { params, userId } = req.body;
    const result = await AIService.generateCoverLetter(params, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-cover-letter error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate cover letter" });
  }
});

app.post("/api/ai/generate-interview-prep", async (req, res) => {
  try {
    const { params, userId } = req.body;
    const result = await AIService.generateInterviewPrep(params, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-interview-prep error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate interview prep" });
  }
});

// Phase 6 Career Tools Persistence Endpoints (Server-Enforced Ownership)

// Applications
app.get("/api/career/applications", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const apps = getUserApplications(userId);
  return res.json({ success: true, data: apps });
});

app.get("/api/career/applications/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || "default_user";
    const app = getApplicationById(userId, req.params.id);
    return res.json({ success: true, data: app });
  } catch (err) {
    return res.status(404).json({ success: false, error: err.message });
  }
});

app.post("/api/career/applications", (req, res) => {
  try {
    const { userId, ...appData } = req.body;
    const app = saveApplication(userId || "default_user", appData);
    logCareerActivity(userId || "default_user", {
      type: "APPLICATION_SAVED",
      title: `Saved ${app.jobTitle} at ${app.company}`,
      description: `Application status set to ${app.status}`,
    });
    return res.json({ success: true, data: app });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.delete("/api/career/applications/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || (req.body?.userId as string) || "default_user";
    const result = deleteApplication(userId, req.params.id);
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Cover Letters
app.get("/api/career/cover-letters", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const letters = getUserCoverLetters(userId);
  return res.json({ success: true, data: letters });
});

app.get("/api/career/cover-letters/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || "default_user";
    const letter = getCoverLetterById(userId, req.params.id);
    return res.json({ success: true, data: letter });
  } catch (err) {
    return res.status(404).json({ success: false, error: err.message });
  }
});

app.post("/api/career/cover-letters", (req, res) => {
  try {
    const { userId, ...letterData } = req.body;
    const letter = saveCoverLetter(userId || "default_user", letterData);
    logCareerActivity(userId || "default_user", {
      type: "COVER_LETTER_SAVED",
      title: `Updated cover letter: ${letter.title}`,
      description: `Targeting ${letter.company || "Company"}`,
    });
    return res.json({ success: true, data: letter });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.delete("/api/career/cover-letters/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || "default_user";
    const result = deleteCoverLetter(userId, req.params.id);
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Interview Preps
app.get("/api/career/interview-prep", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const preps = getUserInterviewPreps(userId);
  return res.json({ success: true, data: preps });
});

app.get("/api/career/interview-prep/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || "default_user";
    const prep = getInterviewPrepById(userId, req.params.id);
    return res.json({ success: true, data: prep });
  } catch (err) {
    return res.status(404).json({ success: false, error: err.message });
  }
});

app.post("/api/career/interview-prep", (req, res) => {
  try {
    const { userId, ...prepData } = req.body;
    const prep = saveInterviewPrep(userId || "default_user", prepData);
    logCareerActivity(userId || "default_user", {
      type: "INTERVIEW_PREP_SAVED",
      title: `Updated interview prep: ${prep.jobTitle} at ${prep.company}`,
      description: `Contains ${prep.questions?.length || 0} questions`,
    });
    return res.json({ success: true, data: prep });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.delete("/api/career/interview-prep/:id", (req, res) => {
  try {
    const userId = (req.query.userId as string) || "default_user";
    const result = deleteInterviewPrep(userId, req.params.id);
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Career Profile
app.get("/api/career/profile", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const profile = getCareerProfile(userId);
  return res.json({ success: true, data: profile });
});

app.post("/api/career/profile", (req, res) => {
  try {
    const { userId, ...profileData } = req.body;
    const profile = saveCareerProfile(userId || "default_user", profileData);
    return res.json({ success: true, data: profile });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Activities
app.get("/api/career/activities", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const activities = getUserActivities(userId);
  return res.json({ success: true, data: activities });
});

// Backward compatibility API route for existing forms
app.post("/api/generate-ai-content", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
      });

      const text = response.text || "";
      return res.json({ text });
    }

    // Fallback generation if GEMINI_API_KEY is not set
    console.log("GEMINI_API_KEY not set, using smart AI fallback content.");
    const lowerPrompt = prompt.toLowerCase();

    // Summary prompt handler
    if (lowerPrompt.includes("summery") || lowerPrompt.includes("summary") || lowerPrompt.includes("json format")) {
      const match = prompt.match(/job title:\s*([^,]+)/i);
      const jobTitle = match && match[1]?.trim() ? match[1].trim() : "Software Developer";

      const fallbackSummaries = [
        {
          experience_level: "Fresher / Entry Level",
          summary: `Motivated and detail-oriented ${jobTitle} with a strong foundation in modern technology principles and hands-on project experience. Eager to leverage technical skills, problem-solving abilities, and passion for continuous learning in a dynamic team environment.`
        },
        {
          experience_level: "Mid Level",
          summary: `Results-driven ${jobTitle} with 3+ years of experience designing, building, and maintaining scalable solutions. Proven expertise in optimizing workflows, enhancing application performance, and collaborating across cross-functional teams to deliver high-quality products.`
        },
        {
          experience_level: "Senior Level",
          summary: `Seasoned ${jobTitle} with 7+ years of experience leading engineering initiatives, architecting robust systems, and mentoring development teams. Skilled at transforming business requirements into innovative, reliable, and high-performance technical solutions.`
        }
      ];

      return res.json({ text: JSON.stringify(fallbackSummaries) });
    }

    // Experience / RichText bullet points prompt handler
    if (lowerPrompt.includes("bullet points") || lowerPrompt.includes("html tags") || lowerPrompt.includes("position titile")) {
      const match = prompt.match(/position titile:\s*([^,]+)/i) || prompt.match(/position title:\s*([^,]+)/i);
      const positionTitle = match && match[1]?.trim() ? match[1].trim() : "Professional";

      const htmlBullets = `<ul>
  <li>Led design and implementation of core modules for ${positionTitle} projects, resulting in 25% efficiency gains.</li>
  <li>Collaborated with cross-functional stakeholders to align technical specifications with business objectives.</li>
  <li>Optimized workflows and system architecture to improve performance, scalability, and maintainability.</li>
  <li>Troubleshot critical issues, identified root causes, and deployed automated solutions to prevent recurrence.</li>
  <li>Mentored team members, conducted thorough peer reviews, and promoted industry best practices.</li>
</ul>`;

      return res.json({ text: htmlBullets });
    }

    // Generic text response fallback
    return res.json({
      text: `Professional experience as a skilled practitioner focused on driving impactful outcomes, streamlining operations, and building innovative solutions.`
    });
  } catch (err) {
    console.error("Error generating AI content:", err);
    return res.json({
      text: JSON.stringify([
        {
          experience_level: "Entry Level",
          summary: "Dedicated professional with a strong educational background and eager to contribute to team success through hard work, attention to detail, and excellent organizational skills."
        },
        {
          experience_level: "Mid Level",
          summary: "Experienced specialist with a track record of delivering high-quality results, improving process efficiency, and managing key projects across technical domains."
        },
        {
          experience_level: "Senior Level",
          summary: "Strategic leader with extensive industry experience in driving growth, architecting end-to-end solutions, and guiding cross-functional teams to achieve organizational goals."
        }
      ])
    });
  }
});

// Vite & Static middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method === "GET" && !req.path.startsWith("/api")) {
        res.sendFile(path.join(distPath, "index.html"));
      } else {
        next();
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Resume Builder Server running at http://localhost:${PORT}`);
  });
}

startServer();
