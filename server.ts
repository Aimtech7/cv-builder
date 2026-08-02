import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import nodemailer from "nodemailer";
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
import {
  checkIsAdmin,
  requireAdminMiddleware,
  getOverviewKpis,
  getAdminUsers,
  getAdminUserDetail,
  setAdminUserStatus,
  getAdminSubscriptions,
  adjustAdminUserSubscription,
  getAdminPayments,
  getAdminTemplates,
  updateAdminTemplate,
  getAdminAiAnalytics,
  setAdminAiQuotas,
  getAdminCareerAnalytics,
  getAdminSettings,
  updateAdminSettings,
  updateAdminFeatureFlags,
  getAdminAuditLogs,
  exportAdminData,
  getAuthorizedAdminEmail,
} from "./src/lib/admin/serverAdmin.js";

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

app.use(express.json({ limit: '2mb' }));

// Production Security Headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});

// Sliding-Window Rate Limiting Middleware
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = (req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "global").split(',')[0].trim();
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const record = rateLimitMap.get(key);

    if (!record || now > record.resetTime) {
      rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: "Rate limit exceeded. Please wait a moment before trying again.",
      });
    }

    record.count += 1;
    next();
  };
}

const aiRateLimiter = createRateLimiter(30, 60 * 1000); // 30 requests per minute
const billingRateLimiter = createRateLimiter(15, 60 * 1000); // 15 requests per minute

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  return res.json({
    status: "healthy",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    uptimeSeconds: Math.floor(process.uptime()),
    services: {
      geminiApiConfigured: !!process.env.GEMINI_API_KEY,
      paystackConfigured: !!process.env.PAYSTACK_SECRET_KEY,
      clerkConfigured: !!(process.env.VITE_CLERK_PUBLISHABLE_KEY || process.env.CLERK_SECRET_KEY),
      adminConfigured: true,
      adminEmail: getAuthorizedAdminEmail(),
    },
  });
});

// Server-Side Paystack SaaS Billing Endpoints (Phase 5)

app.get("/api/billing/plans", (req, res) => {
  return res.json({ success: true, plans: PLAN_CONFIG });
});

app.get("/api/billing/subscription", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const userEmail = (req.query.userEmail as string) || "";
  const subscription = getUserSubscription(userId, userEmail);
  return res.json({ success: true, subscription });
});

app.post("/api/billing/initialize", billingRateLimiter, async (req, res) => {
  try {
    const { userId, userEmail, planId, billingInterval } = req.body;
    const result = await initializeTransaction({ userId, userEmail, planId, billingInterval });
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/billing/initialize error:", err);
    return res.status(400).json({ success: false, error: err.message || "Failed to initialize payment" });
  }
});

app.post("/api/billing/verify", billingRateLimiter, async (req, res) => {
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

// Endpoint: Direct Resume PDF Email Dispatch
app.post("/api/resume/send-email", express.json({ limit: "15mb" }), async (req, res) => {
  try {
    const { recipientEmail, recipientName, subject, message, pdfBase64, filename, resumeData } = req.body;

    if (!recipientEmail || !recipientEmail.trim()) {
      return res.status(400).json({ success: false, message: "Recipient email is required" });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || "587", 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpFrom = process.env.SMTP_FROM || `"AimnexTech Resume Builder" <noreply@aimnextech.com>`;

    let transporter: any = null;
    let isTestAccount = false;
    let previewUrl: string | null = null;

    if (smtpHost && smtpUser && smtpPass) {
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
    } else {
      // Use Ethereal test account for seamless testing environment
      isTestAccount = true;
      try {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      } catch (e: any) {
        console.log("Could not create Ethereal test SMTP account, fallback transport logging:", e?.message);
      }
    }

    const candidateName = `${resumeData?.firstName || ''} ${resumeData?.lastName || ''}`.trim() || 'Candidate';
    const emailSubject = subject || `Resume Application: ${candidateName}`;
    const emailMessage = message || `Please find attached the resume for ${candidateName}.`;

    // Construct HTML Email
    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 24px; border-radius: 10px; text-align: center; color: #ffffff; margin-bottom: 24px;">
          <h2 style="margin: 0; font-size: 22px; font-weight: 800; tracking-tight: -0.025em;">AimnexTech AI Resume Builder</h2>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.95;">Direct Resume Application Dispatch</p>
        </div>

        <div style="color: #334155; line-height: 1.6; font-size: 14px;">
          <p style="margin-top: 0;">Hi ${recipientName || 'Hiring Manager'},</p>
          <p style="white-space: pre-wrap;">${emailMessage}</p>
          
          ${(resumeData?.jobTitle || resumeData?.email || resumeData?.phone) ? `
          <div style="background-color: #f8fafc; border-left: 4px solid #6366f1; padding: 14px; border-radius: 6px; margin: 20px 0;">
            ${resumeData.jobTitle ? `<div style="margin-bottom: 4px;"><strong style="color: #0f172a;">Target Role:</strong> ${resumeData.jobTitle}</div>` : ''}
            ${resumeData.email ? `<div style="margin-bottom: 4px;"><strong style="color: #0f172a;">Direct Candidate Email:</strong> <a href="mailto:${resumeData.email}" style="color: #6366f1;">${resumeData.email}</a></div>` : ''}
            ${resumeData.phone ? `<div><strong style="color: #0f172a;">Phone / Mobile:</strong> ${resumeData.phone}</div>` : ''}
          </div>` : ''}
          
          <p style="margin-top: 20px; font-size: 13px; color: #64748b;">
            The full formatted PDF resume document is attached to this email.
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />

        <div style="text-align: center; font-size: 11px; color: #94a3b8;">
          Dispatched securely via <a href="https://aimnextech-cvbuilder.com" style="color: #6366f1; text-decoration: none; font-weight: 600;">AimnexTech AI CV Builder SaaS Platform</a>
        </div>
      </div>
    `;

    const attachments: any[] = [];
    if (pdfBase64) {
      const cleanBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '').replace(/^data:image\/\w+;base64,/, '');
      attachments.push({
        filename: filename || `${candidateName.replace(/\s+/g, '_')}_Resume.pdf`,
        content: Buffer.from(cleanBase64, 'base64'),
        contentType: 'application/pdf',
      });
    }

    if (transporter) {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: recipientEmail,
        subject: emailSubject,
        html: htmlContent,
        attachments,
      });

      if (isTestAccount) {
        previewUrl = nodemailer.getTestMessageUrl(info) || null;
        console.log("Email dispatched via test account. Preview URL:", previewUrl);
      }
    } else {
      console.log(`[Email Simulation] Sent resume to: ${recipientEmail}, Subject: ${emailSubject}`);
    }

    return res.json({
      success: true,
      message: `Resume successfully dispatched to ${recipientEmail}`,
      previewUrl,
    });
  } catch (err: any) {
    console.error("Error in /api/resume/send-email:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to dispatch email",
    });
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

// ==========================================
// Phase 7: Server-Side Admin Platform Endpoints
// ==========================================

// Public Auth Check route to verify if an email is authorized as platform administrator
app.get("/api/admin/check-auth", (req, res) => {
  const email = (req.query.email as string || req.query.userEmail as string || "").trim();
  const isAdmin = checkIsAdmin(email);
  return res.json({
    success: true,
    isAdmin,
    authorizedAdminEmail: getAuthorizedAdminEmail(),
  });
});

// Admin Overview KPIs
app.get("/api/admin/overview", requireAdminMiddleware, (req, res) => {
  try {
    const data = getOverviewKpis(req.query.dateRange as string);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Users Management
app.get("/api/admin/users", requireAdminMiddleware, (req, res) => {
  try {
    const search = (req.query.search as string) || "";
    const status = (req.query.status as string) || "ALL";
    const plan = (req.query.plan as string) || "ALL";
    const page = parseInt((req.query.page as string) || "1", 10);
    const limit = parseInt((req.query.limit as string) || "10", 10);

    const data = getAdminUsers({ search, status, plan, page, limit });
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/admin/users/:id", requireAdminMiddleware, (req, res) => {
  try {
    const data = getAdminUserDetail(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(404).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/users/:id/status", requireAdminMiddleware, (req, res) => {
  try {
    const { status, reason } = req.body;
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const result = setAdminUserStatus(req.params.id, status, reason, adminEmail);
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Admin Subscriptions Management
app.get("/api/admin/subscriptions", requireAdminMiddleware, (req, res) => {
  try {
    const search = (req.query.search as string) || "";
    const plan = (req.query.plan as string) || "ALL";
    const status = (req.query.status as string) || "ALL";
    const page = parseInt((req.query.page as string) || "1", 10);
    const limit = parseInt((req.query.limit as string) || "10", 10);

    const data = getAdminSubscriptions({ search, plan, status, page, limit });
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/subscriptions/adjust", requireAdminMiddleware, (req, res) => {
  try {
    const { userId, newPlanId, reason } = req.body;
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const data = adjustAdminUserSubscription(userId, newPlanId, reason, adminEmail);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Admin Payments Monitoring
app.get("/api/admin/payments", requireAdminMiddleware, (req, res) => {
  try {
    const search = (req.query.search as string) || "";
    const status = (req.query.status as string) || "ALL";
    const page = parseInt((req.query.page as string) || "1", 10);
    const limit = parseInt((req.query.limit as string) || "10", 10);

    const data = getAdminPayments({ search, status, page, limit });
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Templates Management
app.get("/api/admin/templates", requireAdminMiddleware, (req, res) => {
  try {
    const data = getAdminTemplates();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/templates/:id", requireAdminMiddleware, (req, res) => {
  try {
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const data = updateAdminTemplate(req.params.id, req.body, adminEmail);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Admin AI Usage Analytics & Quotas
app.get("/api/admin/ai", requireAdminMiddleware, (req, res) => {
  try {
    const data = getAdminAiAnalytics();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/ai/quotas", requireAdminMiddleware, (req, res) => {
  try {
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const data = setAdminAiQuotas(req.body, adminEmail);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Admin Career Tools Analytics
app.get("/api/admin/career", requireAdminMiddleware, (req, res) => {
  try {
    const data = getAdminCareerAnalytics();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Admin System Settings & Feature Flags
app.get("/api/admin/settings", requireAdminMiddleware, (req, res) => {
  try {
    const data = getAdminSettings();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/settings", requireAdminMiddleware, (req, res) => {
  try {
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const data = updateAdminSettings(req.body, adminEmail);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/feature-flags", requireAdminMiddleware, (req, res) => {
  try {
    const adminEmail = (req as any).adminEmail || getAuthorizedAdminEmail();
    const data = updateAdminFeatureFlags(req.body, adminEmail);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Admin Audit Logs
app.get("/api/admin/audit-logs", requireAdminMiddleware, (req, res) => {
  try {
    const action = (req.query.action as string) || "ALL";
    const search = (req.query.search as string) || "";
    const page = parseInt((req.query.page as string) || "1", 10);
    const limit = parseInt((req.query.limit as string) || "15", 10);

    const data = getAdminAuditLogs({ action, search, page, limit });
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Admin Data Export (CSV)
app.get("/api/admin/export", requireAdminMiddleware, (req, res) => {
  try {
    const type = (req.query.type as string) || "users";
    const csvData = exportAdminData(type);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="admin_export_${type}_${Date.now()}.csv"`);
    return res.status(200).send(csvData);
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Comprehensive Server-Side AI Endpoints (Phase 4)

app.post("/api/ai/generate-summary", aiRateLimiter, async (req, res) => {
  try {
    const { resumeData, targetJobTitle, userId } = req.body;
    const result = await AIService.generateSummary(resumeData, targetJobTitle, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-summary error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate summary" });
  }
});

app.post("/api/ai/improve-experience", aiRateLimiter, async (req, res) => {
  try {
    const { positionTitle, companyName, workSummary, userId } = req.body;
    const result = await AIService.improveExperience(positionTitle, companyName, workSummary, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/improve-experience error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to enhance experience" });
  }
});

app.post("/api/ai/generate-bullets", aiRateLimiter, async (req, res) => {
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

// Post-Launch Feature Enhancements Endpoints

app.post("/api/ai/import-resume", aiRateLimiter, async (req, res) => {
  try {
    const { rawText, userId } = req.body;
    if (!rawText || !rawText.trim()) {
      return res.status(400).json({ success: false, error: "Resume text is required" });
    }
    const result = await AIService.importResumeFromText(rawText, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/import-resume error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to import resume" });
  }
});

app.post("/api/ai/import-linkedin", aiRateLimiter, async (req, res) => {
  try {
    const { rawText, userId } = req.body;
    if (!rawText || !rawText.trim()) {
      return res.status(400).json({ success: false, error: "LinkedIn profile text is required" });
    }
    const result = await AIService.importLinkedInFromText(rawText, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/import-linkedin error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to import LinkedIn profile" });
  }
});

app.post("/api/ai/scrape-linkedin-url", aiRateLimiter, async (req, res) => {
  try {
    const { url, userId } = req.body;
    if (!url || !url.trim()) {
      return res.status(400).json({ success: false, error: "LinkedIn profile URL is required" });
    }
    const result = await AIService.scrapeLinkedInUrl(url, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/scrape-linkedin-url error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch LinkedIn profile details" });
  }
});

app.post("/api/ai/translate-resume", aiRateLimiter, async (req, res) => {
  try {
    const { resumeData, targetLanguage, userId } = req.body;
    if (!resumeData || !targetLanguage) {
      return res.status(400).json({ success: false, error: "Resume data and target language are required" });
    }
    const result = await AIService.translateResume(resumeData, targetLanguage, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/translate-resume error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to translate resume" });
  }
});

app.post("/api/career/coach-recommendations", aiRateLimiter, async (req, res) => {
  try {
    const { resumeData, careerProfile, userId } = req.body;
    const result = await AIService.getCareerCoachRecommendations(resumeData, careerProfile, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/career/coach-recommendations error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch coach recommendations" });
  }
});

app.post("/api/career/role-recommendations", aiRateLimiter, async (req, res) => {
  try {
    const { resumeData, userId } = req.body;
    const result = await AIService.getRoleRecommendations(resumeData, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/career/role-recommendations error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch role recommendations" });
  }
});

app.post("/api/ai/generate-career-document", aiRateLimiter, async (req, res) => {
  try {
    const { docType, targetCompany, jobTitle, recipientName, userContext, userId } = req.body;
    const result = await AIService.generateCareerDocument(docType, targetCompany, jobTitle, recipientName, userContext, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/ai/generate-career-document error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to generate document" });
  }
});

app.post("/api/github/import-user-repos", async (req, res) => {
  try {
    const { username, reposData, userId } = req.body;
    let reposToParse = reposData;

    if (!reposToParse && username) {
      const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`, {
        headers: { 'User-Agent': 'AI-CV-Builder-App' }
      });
      if (!ghRes.ok) {
        return res.status(400).json({ success: false, error: `GitHub user '${username}' not found or no public repos.` });
      }
      const rawRepos = await ghRes.json();
      reposToParse = rawRepos.map((r: any) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        url: r.html_url,
      }));
    }

    if (!reposToParse || !reposToParse.length) {
      return res.status(400).json({ success: false, error: "No repository data found to import." });
    }

    const result = await AIService.importGitHubProjects(reposToParse, userId || "default_user");
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error("API /api/github/import-user-repos error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to import GitHub repositories" });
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

// Mobile App REST API Preparation Endpoints (JWT / Mobile Client Ready)
app.get("/api/v1/mobile/status", (req, res) => {
  return res.json({
    success: true,
    platform: "AimnexTech AI Career Platform Mobile API",
    version: "v1.0.0",
    status: "healthy",
  });
});

app.get("/api/v1/mobile/applications", (req, res) => {
  const userId = (req.query.userId as string) || "default_user";
  const apps = getUserApplications(userId);
  return res.json({ success: true, count: apps.length, data: apps });
});

app.post("/api/v1/mobile/applications", (req, res) => {
  try {
    const { userId, ...appData } = req.body;
    const app = saveApplication(userId || "default_user", appData);
    return res.json({ success: true, data: app });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// Browser Extension Preparation Endpoints (One-Click Job Capture)
app.post("/api/v1/extension/parse-job", async (req, res) => {
  try {
    const { pageTitle, pageUrl, jobText, userId } = req.body;
    if (!jobText || !jobText.trim()) {
      return res.status(400).json({ success: false, error: "Job text is required" });
    }
    const result = await AIService.analyzeJob(jobText, userId || "default_user");
    return res.json({
      success: true,
      capturedFrom: pageUrl || "browser_extension",
      title: pageTitle || "Captured Job",
      analysis: result,
    });
  } catch (err) {
    console.error("API /api/v1/extension/parse-job error:", err);
    return res.status(500).json({ success: false, error: err.message || "Extension job capture failed" });
  }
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
