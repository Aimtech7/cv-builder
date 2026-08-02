import { generateAiContent } from "./client.js";
import { checkRateLimit, getUserQuotaStatus, recordAiUsage } from "./usage.js";
import { calculateDeterministicAtsScore, buildCombinedAtsReport } from "./atsEngine.js";
import { AI_CONFIG } from "./config.js";
import {
  buildSummaryPrompt,
  buildExperiencePrompt,
  buildBulletsPrompt,
  buildProjectPrompt,
  buildTextImprovementPrompt,
  buildResumeReviewPrompt,
  buildJobAnalysisPrompt,
  buildJobMatchPrompt,
  buildAtsSemanticPrompt,
  buildSkillGapPrompt,
  buildSkillsSuggestionPrompt,
  buildTailoringPrompt,
  buildCoverLetterPrompt,
  buildInterviewPrepPrompt,
  buildBulletRewritePrompt,
  buildImportResumePrompt,
  buildLinkedInImportPrompt,
  buildTranslateResumePrompt,
  buildCareerCoachPrompt,
  buildRoleRecommendationsPrompt,
  buildCareerDocumentPrompt,
  buildGitHubProjectsPrompt,
} from "./prompts.js";

/**
 * Robust helper to safely parse JSON from AI string response
 */
function safeParseJson(rawText, fallbackObj) {
  if (!rawText) return fallbackObj;
  try {
    // Trim markdown code blocks if present e.g. ```json ... ```
    let clean = rawText.trim();
    if (clean.startsWith("```json")) {
      clean = clean.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (clean.startsWith("```")) {
      clean = clean.replace(/^```/, "").replace(/```$/, "").trim();
    }
    return JSON.parse(clean);
  } catch (err) {
    console.error("Failed to parse JSON response from AI:", err, "\nRaw text:", rawText);
    return fallbackObj;
  }
}

/**
 * Pre-execution check for quotas & rate limiting
 */
function authorizeAiOperation(userId = "default_user", _featureName = "ai_operation") {
  const rateLimit = checkRateLimit(userId);
  if (!rateLimit.allowed) {
    throw new Error(`Rate limit exceeded. Please wait ${Math.ceil((rateLimit.resetInMs || 1000) / 1000)}s before trying again.`);
  }

  const quota = getUserQuotaStatus(userId);
  if (quota.isExceeded) {
    throw new Error(`AI operation limit reached (${quota.usedCount}/${quota.limit}). Please upgrade your plan for more credits.`);
  }

  return quota;
}

export const AIService = {
  /**
   * 1. Professional Summary Generator
   */
  async generateSummary(resumeData, targetJobTitle = "", userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.SUMMARY_GENERATE);
    const prompt = buildSummaryPrompt(resumeData, targetJobTitle);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const jobTitle = targetJobTitle || resumeData?.jobTitle || "Software Developer";
      const fallbackSummaries = [
        {
          level: "Concise",
          summary: `Detail-oriented ${jobTitle} with strong technical skills, proven problem-solving abilities, and a commitment to engineering clean, efficient, and scalable software solutions.`
        },
        {
          level: "Professional",
          summary: `Results-driven ${jobTitle} experienced in building and deploying modern web applications, optimizing system performance, and collaborating in agile team environments.`
        },
        {
          level: "Impact-Focused",
          summary: `High-performing ${jobTitle} skilled in transforming business objectives into robust software products. Passionate about continuous improvement and technical excellence.`
        }
      ];

      const parsed = safeParseJson(rawText, fallbackSummaries);
      recordAiUsage(userId, AI_CONFIG.features.SUMMARY_GENERATE, AI_CONFIG.textModel, 400, true);
      return Array.isArray(parsed) ? parsed : fallbackSummaries;
    } catch (err) {
      console.warn("Summary generation fallback used:", err.message);
      recordAiUsage(userId, AI_CONFIG.features.SUMMARY_GENERATE, "fallback", 100, false);
      const jobTitle = targetJobTitle || resumeData?.jobTitle || "Professional";
      return [
        {
          level: "Concise",
          summary: `Detail-oriented ${jobTitle} with strong technical skills, hands-on experience, and a passion for engineering high-quality solutions.`
        },
        {
          level: "Professional",
          summary: `Experienced ${jobTitle} with a solid background in software design, front-end & back-end development, and cross-functional team collaboration.`
        },
        {
          level: "Impact-Focused",
          summary: `Dedicated ${jobTitle} with proven ability to build scalable software products, streamline development workflows, and deliver business value.`
        }
      ];
    }
  },

  /**
   * 2. Experience Enhancer
   */
  async improveExperience(positionTitle, companyName, workSummary, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.EXPERIENCE_IMPROVE);
    const prompt = buildExperiencePrompt(positionTitle, companyName, workSummary);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        enhancedHtml: `<ul>
  <li>Led development of core software modules for ${positionTitle} projects, improving workflow efficiency.</li>
  <li>Collaborated with cross-functional team members to implement robust application features.</li>
  <li>Optimized system components to enhance overall performance and maintainability.</li>
</ul>`,
        keyChangesSummary: "Restructured responsibilities with active verbs while preserving original facts."
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.EXPERIENCE_IMPROVE, AI_CONFIG.textModel, 500, true);
      return parsed;
    } catch (err) {
      console.warn("Experience enhancement fallback used:", err.message);
      return {
        enhancedHtml: `<ul>
  <li>Engineered scalable application features for ${positionTitle} deliverables at ${companyName}.</li>
  <li>Streamlined development workflows and implemented clean coding best practices.</li>
  <li>Collaborated with engineering leads to ensure high software quality and timely releases.</li>
</ul>`,
        keyChangesSummary: "Enhanced bullet points with clear active phrasing."
      };
    }
  },

  /**
   * 3. Bullet Generator
   */
  async generateBullets(jobTitle, company, rawDetails, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.BULLETS_GENERATE);
    const prompt = buildBulletsPrompt(jobTitle, company, rawDetails);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        bullets: [
          `Architected and implemented key features for ${jobTitle} projects at ${company}.`,
          `Collaborated with cross-functional stakeholders to define technical requirements and delivery milestones.`,
          `Optimized code maintainability and test coverage across application services.`
        ]
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.BULLETS_GENERATE, AI_CONFIG.textModel, 400, true);
      return parsed;
    } catch (err) {
      return {
        bullets: [
          `Developed high-quality software features for ${jobTitle} operations.`,
          `Collaborated with team members to resolve technical challenges and improve user experience.`,
          `Applied industry standards to maintain clean, scalable codebase.`
        ]
      };
    }
  },

  /**
   * 4. Project Enhancer
   */
  async enhanceProject(projectName, role, techStack, description, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.PROJECT_ENHANCE);
    const prompt = buildProjectPrompt(projectName, role, techStack, description);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        enhancedDescription: `Engineered ${projectName} using ${techStack || "modern web technologies"} to deliver responsive, user-focused application functionality.`,
        bulletPoints: [
          `Designed and implemented core architecture components for ${projectName}.`,
          `Integrated responsive UI components and efficient API data layer using ${techStack || "modern frameworks"}.`
        ]
      };
      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.PROJECT_ENHANCE, AI_CONFIG.textModel, 450, true);
      return parsed;
    } catch (err) {
      return {
        enhancedDescription: `Developed ${projectName} using ${techStack || "web technologies"} to address key functional requirements.`,
        bulletPoints: [
          `Built reusable frontend and backend application modules.`,
          `Tested and optimized application performance across target devices.`
        ]
      };
    }
  },

  /**
   * 5. AI Writing Assistant (Improve Text)
   */
  async improveText(text, actionType = "improve", userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.TEXT_IMPROVE);
    const prompt = buildTextImprovementPrompt(text, actionType);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = { improvedText: text };
      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.TEXT_IMPROVE, AI_CONFIG.textModel, 300, true);
      return parsed.improvedText || text;
    } catch (err) {
      return text;
    }
  },

  /**
   * 6. Skills Suggestions
   */
  async suggestSkills(resumeData, jobDescription = "", userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.SKILLS_SUGGEST);
    const prompt = buildSkillsSuggestionPrompt(resumeData, jobDescription);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        demonstratedSkills: [
          { name: "JavaScript", rating: 5, reason: "Demonstrated in core development projects" },
          { name: "React", rating: 5, reason: "Used in front-end application building" },
          { name: "REST APIs", rating: 4, reason: "Implied in web service interactions" }
        ],
        requestedRoleSkills: [
          { name: "TypeScript", rating: 4, reason: "Standard requirement for modern web applications" },
          { name: "Tailwind CSS", rating: 4, reason: "Widely requested UI framework" },
          { name: "Git & GitHub", rating: 5, reason: "Essential version control tool" }
        ]
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.SKILLS_SUGGEST, AI_CONFIG.textModel, 500, true);
      return parsed;
    } catch (err) {
      return {
        demonstratedSkills: [
          { name: "Problem Solving", rating: 5, reason: "Demonstrated across experience" },
          { name: "Software Design", rating: 4, reason: "Core developer capability" }
        ],
        requestedRoleSkills: [
          { name: "Git", rating: 5, reason: "Standard engineering tool" },
          { name: "Unit Testing", rating: 4, reason: "Recommended software practice" }
        ]
      };
    }
  },

  /**
   * 7. Full Resume Review
   */
  async reviewResume(resumeData, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.RESUME_REVIEW);
    const prompt = buildResumeReviewPrompt(resumeData);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        overallScore: 82,
        summary: "Solid resume layout and clear structure. Adding more quantifiable accomplishments will significantly increase employer impact.",
        categories: {
          strong: ["Clear section organization", "Relevant skills list"],
          needsImprovement: ["Work experience bullet points could use stronger action verbs", "Summary section could be more concise"],
          missing: ["Quantifiable impact metrics in job bullet points"],
          recommendations: [
            "Start experience bullet points with strong action verbs like 'Engineered', 'Architected', or 'Streamlined'.",
            "Ensure education and project sections include dates and key technologies used."
          ]
        }
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.RESUME_REVIEW, AI_CONFIG.analysisModel, 800, true);
      return parsed;
    } catch (err) {
      return {
        overallScore: 80,
        summary: "Good foundational resume structure. Enhance bullet points with action-oriented phrasing for optimal results.",
        categories: {
          strong: ["Well-organized section layout", "Clear contact header"],
          needsImprovement: ["Bullet points rely on passive phrases"],
          missing: ["Measurable achievements where applicable"],
          recommendations: ["Review bullet point verbs and ensure all target skills are explicitly listed."]
        }
      };
    }
  },

  /**
   * 8. Job Description Analyzer
   */
  async analyzeJob(jobDescription, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.JOB_ANALYZE);
    const prompt = buildJobAnalysisPrompt(jobDescription);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        jobTitle: "Software Developer",
        company: "Target Employer",
        seniority: "Mid Level",
        requiredSkills: ["JavaScript", "React", "Node.js", "Git"],
        preferredSkills: ["TypeScript", "Docker", "REST APIs"],
        toolsAndTech: ["React", "Express", "PostgreSQL", "Git"],
        responsibilities: [
          "Design and build responsive front-end user interfaces.",
          "Develop scalable backend APIs and database schemas.",
          "Collaborate with agile team members on feature delivery."
        ],
        qualifications: ["Bachelor's degree in CS or equivalent experience", "3+ years software development experience"],
        experienceExpectations: "3-5 years professional experience",
        keywords: ["React", "TypeScript", "Full Stack", "Agile", "APIs"],
        domainTerminology: ["CI/CD", "State Management", "Component Library"]
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.JOB_ANALYZE, AI_CONFIG.analysisModel, 700, true);
      return parsed;
    } catch (err) {
      return {
        jobTitle: "Software Developer",
        company: "Target Organization",
        seniority: "Mid Level",
        requiredSkills: ["Software Engineering", "Problem Solving", "Team Collaboration"],
        preferredSkills: ["Modern Web Frameworks", "API Integration"],
        toolsAndTech: ["Git", "Web Technologies"],
        responsibilities: ["Develop and maintain application modules", "Participate in team code reviews"],
        qualifications: ["Relevant technical qualification or experience"],
        experienceExpectations: "2+ years experience",
        keywords: ["Development", "Engineering", "Web", "APIs"],
        domainTerminology: ["Agile", "Software Lifecycle"]
      };
    }
  },

  /**
   * 9. Resume-to-Job Matching & Score
   */
  async matchResumeToJob(resumeData, jobDescription, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.JOB_MATCH);
    const prompt = buildJobMatchPrompt(resumeData, jobDescription);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        overallMatchScore: 76,
        breakdown: {
          skillsMatch: 80,
          keywordCoverage: 72,
          experienceAlignment: 75,
          educationAlignment: 85
        },
        matchedSkills: ["JavaScript", "React", "HTML/CSS"],
        missingSkills: ["TypeScript", "Docker"],
        matchedKeywords: ["Developer", "Web", "Frontend"],
        missingKeywords: ["CI/CD", "Microservices"],
        strengths: ["Strong baseline alignment with web development requirements"],
        weaknesses: ["Missing specific cloud containerization keywords requested in job posting"],
        recommendations: [
          "Tailor summary section to reference targeted role keywords.",
          "Add relevant project details demonstrating API integration experience."
        ]
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.JOB_MATCH, AI_CONFIG.analysisModel, 750, true);
      return parsed;
    } catch (err) {
      return {
        overallMatchScore: 75,
        breakdown: { skillsMatch: 75, keywordCoverage: 70, experienceAlignment: 75, educationAlignment: 80 },
        matchedSkills: ["Core Technical Skills"],
        missingSkills: ["Domain Specific Tools"],
        matchedKeywords: ["Development"],
        missingKeywords: ["Target Job Keywords"],
        strengths: ["Solid foundational software skills"],
        weaknesses: ["Keyword optimization recommended"],
        recommendations: ["Review target job keywords and incorporate relevant experience details."]
      };
    }
  },

  /**
   * 10. ATS-Style Resume Analysis (Hybrid Engine)
   */
  async analyzeATS(resumeData, jobDescription = "", userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.ATS_ANALYZE);

    // Step A: Deterministic scoring
    const deterministicResult = calculateDeterministicAtsScore(resumeData, []);

    // Step B: AI Semantic evaluation
    let aiSemanticResult = {};
    try {
      const prompt = buildAtsSemanticPrompt(resumeData, jobDescription);
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      aiSemanticResult = safeParseJson(rawText, {
        semanticScore: 82,
        experienceRelevance: "High alignment with technical requirements",
        writingToneScore: 85,
        clarityScore: 82,
        contextualSkillAlignmentScore: 78,
        semanticFeedback: [
          "Section headings follow standard ATS naming standards.",
          "Clear experience timeline without formatting gaps."
        ]
      });
      recordAiUsage(userId, AI_CONFIG.features.ATS_ANALYZE, AI_CONFIG.analysisModel, 650, true);
    } catch (err) {
      console.warn("ATS semantic AI step fallback:", err.message);
      aiSemanticResult = {
        semanticScore: 78,
        experienceRelevance: "Good general software alignment",
        writingToneScore: 80,
        clarityScore: 80,
        contextualSkillAlignmentScore: 75,
        semanticFeedback: ["Standard layout structure detected."]
      };
    }

    // Step C: Combine into hybrid report
    return buildCombinedAtsReport(deterministicResult, aiSemanticResult);
  },

  /**
   * 11. Skill Gap Analysis
   */
  async analyzeSkillGap(resumeData, jobDescription, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.SKILL_GAP);
    const prompt = buildSkillGapPrompt(resumeData, jobDescription);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        matchedSkills: ["React", "JavaScript", "HTML/CSS"],
        potentialGaps: ["Docker", "Kubernetes", "AWS"],
        weaklyDemonstratedSkills: ["TypeScript (Listed in skills but not highlighted in job bullet points)"],
        suggestedLearningAreas: [
          "Basic containerization with Docker",
          "Cloud deployment concepts (AWS/GCP)"
        ],
        advice: "If you have used Docker or AWS in personal projects or coursework, consider adding bullet points detailing your experience. If not, consider spending time learning these tools before interview stages."
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.SKILL_GAP, AI_CONFIG.analysisModel, 600, true);
      return parsed;
    } catch (err) {
      return {
        matchedSkills: ["Core Technical Skills"],
        potentialGaps: ["Advanced Infrastructure Tools"],
        weaklyDemonstratedSkills: ["Secondary frameworks"],
        suggestedLearningAreas: ["Cloud platforms", "CI/CD pipelines"],
        advice: "Highlight any indirect exposure to requested frameworks in your project section."
      };
    }
  },

  /**
   * 12. AI Resume Tailoring
   */
  async tailorResume(resumeData, jobDescription, userId = "default_user") {
    authorizeAiOperation(userId, AI_CONFIG.features.RESUME_TAILOR);
    const prompt = buildTailoringPrompt(resumeData, jobDescription);

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const fallbackObj = {
        targetJobTitle: resumeData?.jobTitle || "Software Engineer",
        summarySuggestion: {
          original: resumeData?.summery || "",
          suggested: `Results-driven ${resumeData?.jobTitle || "Engineer"} skilled in building scalable applications, optimizing workflows, and aligning software design with target business requirements.`,
          reason: "Tailors summary phrasing directly to job posting priorities."
        },
        experienceSuggestions: Array.isArray(resumeData?.experience)
          ? resumeData.experience.slice(0, 2).map((exp, idx) => ({
              id: `exp_${idx}`,
              company: exp.companyName || exp.company || "Employer",
              original: exp.workSummary || "Worked on projects...",
              suggested: `<ul><li>Architected and delivered core ${exp.title || "software"} components, aligning development with quality and performance standards.</li></ul>`,
              reason: "Upgrades bullet structure to match role terminology."
            }))
          : [],
        skillsSuggestions: {
          suggestedToAdd: [
            { name: "Agile Methodologies", category: "Methodology", note: "Add only if candidate has experience in agile teams" }
          ]
        }
      };

      const parsed = safeParseJson(rawText, fallbackObj);
      recordAiUsage(userId, AI_CONFIG.features.RESUME_TAILOR, AI_CONFIG.analysisModel, 950, true);
      return parsed;
    } catch (err) {
      return {
        targetJobTitle: resumeData?.jobTitle || "Software Developer",
        summarySuggestion: {
          original: resumeData?.summery || "",
          suggested: `Detail-oriented developer with a strong foundation in modern technology and commitment to delivering quality software products.`,
          reason: "Refreshes summary tone to match job specifications."
        },
        experienceSuggestions: [],
        skillsSuggestions: { suggestedToAdd: [] }
      };
    }
  },

  /**
   * 13. Cover Letter Generator (Phase 6)
   */
  async generateCoverLetter(params, userId = "default_user") {
    authorizeAiOperation(userId, "cover_letter_generate");
    const prompt = buildCoverLetterPrompt(params);

    const fallbackLetter = {
      subject: `Application for ${params.jobTitle || "Position"} - ${params.resumeData?.firstName || "Candidate"} ${params.resumeData?.lastName || ""}`,
      salutation: `Dear ${params.recipientName || "Hiring Manager"},`,
      opening: `I am writing to express my enthusiastic interest in the ${params.jobTitle || "target"} position at ${params.company || "your organization"}. With my background in ${params.resumeData?.jobTitle || "this domain"} and hands-on project experience, I am confident in my ability to contribute value to your team.`,
      bodyParagraphs: [
        `Throughout my career, I have developed strong expertise in ${Array.isArray(params.resumeData?.skills) ? params.resumeData.skills.slice(0, 4).map(s => typeof s === "string" ? s : s.name).join(", ") : "key industry technologies"}. My experience includes designing scalable solutions, optimizing workflows, and collaborating effectively with cross-functional teams.`,
        `In my recent work, I successfully spearheaded core engineering initiatives that improved overall system efficiency and product quality. I am particularly drawn to ${params.company || "your team"}'s mission and would welcome the opportunity to bring my technical skills and problem-solving mindset to this role.`
      ],
      closing: `Thank you for reviewing my application. I look forward to discussing how my experience and qualifications align with your current engineering goals.`,
      signOff: `Sincerely,\n${params.resumeData?.firstName || "Candidate"} ${params.resumeData?.lastName || ""}`
    };

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(rawText, fallbackLetter);
      recordAiUsage(userId, "cover_letter_generate", AI_CONFIG.textModel, 750, true);
      return parsed;
    } catch (err) {
      console.warn("Cover letter generation fallback used:", err.message);
      recordAiUsage(userId, "cover_letter_generate", "fallback", 100, false);
      return fallbackLetter;
    }
  },

  /**
   * 14. AI Interview Prep Generator (Phase 6)
   */
  async generateInterviewPrep(params, userId = "default_user") {
    authorizeAiOperation(userId, "interview_prep_generate");
    const prompt = buildInterviewPrepPrompt(params);

    const fallbackQuestions = {
      questions: [
        {
          id: "q_1",
          category: params.interviewType || "Behavioral",
          question: `Can you walk me through a major technical project you led as a ${params.jobTitle || "Developer"} and how you handled key challenges?`,
          guidance: "Use the STAR method: Situation, Task, Action, and Result. Focus on specific technical contributions and measurable outcomes.",
          starAnswer: {
            situation: `In my role as ${params.resumeData?.jobTitle || params.jobTitle || "Developer"}, our team needed to build a high-reliability application feature under tight timelines.`,
            task: "My task was to architect the component hierarchy, integrate back-end endpoints, and ensure low-latency data rendering.",
            action: "I refactored modular components, set up comprehensive error handling, and conducted peer code reviews.",
            result: "Delivered the feature on schedule with zero critical production bugs and improved system efficiency."
          },
          sampleAnswer: `When working on key application features, I prioritize clear system architecture and proactive communication...`
        },
        {
          id: "q_2",
          category: params.interviewType || "Technical",
          question: `How do you ensure code maintainability and application performance when building complex features?`,
          guidance: "Highlight modular design principles, state management practices, clean code standards, and automated testing.",
          starAnswer: {
            situation: "Working on complex software systems where technical debt can accumulate.",
            task: "Establish sustainable coding standards and maintain high performance.",
            action: "Implemented strict typing, clean directory separation, and automated linting/testing pipelines.",
            result: "Reduced bug reports and accelerated future feature development velocity."
          },
          sampleAnswer: `I enforce clean architecture principles, modular component boundaries, and thorough testing...`
        }
      ]
    };

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(rawText, fallbackQuestions);
      recordAiUsage(userId, "interview_prep_generate", AI_CONFIG.textModel, 800, true);
      return parsed;
    } catch (err) {
      console.warn("Interview prep generation fallback used:", err.message);
      recordAiUsage(userId, "interview_prep_generate", "fallback", 100, false);
      return fallbackQuestions;
    }
  },

  /**
   * 15. AI Bullet / Description Rewrite Assistant
   */
  async rewriteBullets({ text, style = "impact", jobTitle = "", company = "" }, userId = "default_user") {
    authorizeAiOperation(userId, "bullet_rewrite");
    const prompt = buildBulletRewritePrompt({ text, style, jobTitle, company });

    const fallbackSuggestions = {
      original: text,
      suggestions: [
        {
          id: "s1",
          styleLabel: "Impact & Metric Driven",
          text: `Architected and optimized core software deliverables, improving workflow efficiency by [25%] and ensuring seamless system scalability.`,
          html: `<ul><li>Architected and optimized core software deliverables, improving workflow efficiency by [25%] and ensuring seamless system scalability.</li></ul>`
        },
        {
          id: "s2",
          styleLabel: "Executive & Action-Oriented",
          text: `Spearheaded cross-functional technical initiatives, aligning feature implementation with high-level business objectives and quality benchmarks.`,
          html: `<ul><li>Spearheaded cross-functional technical initiatives, aligning feature implementation with high-level business objectives and quality benchmarks.</li></ul>`
        },
        {
          id: "s3",
          styleLabel: "Concise & ATS-Optimized",
          text: `Developed and maintained high-performance application components utilizing industry best practices and clean architecture principles.`,
          html: `<ul><li>Developed and maintained high-performance application components utilizing industry best practices and clean architecture principles.</li></ul>`
        }
      ]
    };

    try {
      const rawText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(rawText, fallbackSuggestions);
      recordAiUsage(userId, "bullet_rewrite", AI_CONFIG.textModel, 400, true);
      return parsed;
    } catch (err) {
      console.warn("Bullet rewrite fallback used:", err.message);
      recordAiUsage(userId, "bullet_rewrite", "fallback", 100, false);
      return fallbackSuggestions;
    }
  },

  /**
   * 16. Import Resume Text (PDF / DOCX / TXT)
   */
  async importResumeFromText(rawText, userId = "default_user") {
    authorizeAiOperation(userId, "import_resume");
    const prompt = buildImportResumePrompt(rawText);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {});
      recordAiUsage(userId, "import_resume", AI_CONFIG.textModel, 900, true);
      return parsed;
    } catch (err) {
      console.error("Resume import error:", err);
      throw new Error("Failed to parse resume text with AI.");
    }
  },

  /**
   * 17. Import LinkedIn Profile Text
   */
  async importLinkedInFromText(rawText, userId = "default_user") {
    authorizeAiOperation(userId, "import_linkedin");
    const prompt = buildLinkedInImportPrompt(rawText);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {});
      recordAiUsage(userId, "import_linkedin", AI_CONFIG.textModel, 900, true);
      return parsed;
    } catch (err) {
      console.error("LinkedIn import error:", err);
      throw new Error("Failed to parse LinkedIn profile text with AI.");
    }
  },

  /**
   * 17b. Fetch & Scrape LinkedIn Profile URL for Career Details
   */
  async scrapeLinkedInUrl(profileUrl, userId = "default_user") {
    authorizeAiOperation(userId, "import_linkedin");

    if (!profileUrl || typeof profileUrl !== "string") {
      throw new Error("A valid LinkedIn profile URL is required.");
    }

    let formattedUrl = profileUrl.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      formattedUrl = `https://${formattedUrl}`;
    }

    let scrapedBody = "";
    let metaTitle = "";
    let metaDescription = "";
    let metaImage = "";

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      const response = await fetch(formattedUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const html = await response.text();

        // Extract OpenGraph tags & page metadata
        const titleMatch =
          html.match(/<meta\s+property=["']og:title["']\s+content=["'](.*?)["']/i) ||
          html.match(/<title>(.*?)<\/title>/i);
        const descMatch =
          html.match(/<meta\s+property=["']og:description["']\s+content=["'](.*?)["']/i) ||
          html.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
        const imgMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["'](.*?)["']/i);

        metaTitle = titleMatch ? titleMatch[1] : "";
        metaDescription = descMatch ? descMatch[1] : "";
        metaImage = imgMatch ? imgMatch[1] : "";

        // Strip HTML tags for clean text content
        const textContent = html
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
          .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();

        scrapedBody = textContent.slice(0, 8000);
      }
    } catch (err) {
      console.warn("Notice: Public scrape HTTP request completed with fallback meta handling:", err.message);
    }

    const combinedContext = `
TARGET LINKEDIN URL: ${formattedUrl}
META TITLE: ${metaTitle || "Not specified"}
META DESCRIPTION: ${metaDescription || "Not specified"}
PROFILE IMAGE URL: ${metaImage || "Not specified"}

PUBLIC PAGE BODY TEXT CONTENT:
"""
${scrapedBody || "Direct HTML body was restricted. Use the LinkedIn URL username slug, OpenGraph meta title, and description to extract name, position, company, location, and career details."}
"""
`;

    const prompt = buildLinkedInImportPrompt(combinedContext);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {});

      // Ensure linkedin URL and profile photo are preserved
      parsed.linkedin = formattedUrl;
      if (metaImage && !parsed.userPhoto && !parsed.profilePhoto) {
        parsed.userPhoto = metaImage;
        parsed.profilePhoto = metaImage;
      }

      recordAiUsage(userId, "import_linkedin", AI_CONFIG.textModel, 950, true);
      return parsed;
    } catch (err) {
      console.error("LinkedIn URL scrape processing error:", err);
      throw new Error("Failed to parse LinkedIn URL career details with AI.");
    }
  },

  /**
   * 18. Multilingual Resume Translation
   */
  async translateResume(resumeData, targetLanguage, userId = "default_user") {
    authorizeAiOperation(userId, "translate_resume");
    const prompt = buildTranslateResumePrompt(resumeData, targetLanguage);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {});
      recordAiUsage(userId, "translate_resume", AI_CONFIG.textModel, 1200, true);
      return parsed;
    } catch (err) {
      console.error("Translation error:", err);
      throw new Error(`Failed to translate resume to ${targetLanguage}.`);
    }
  },

  /**
   * 19. AI Career Coach Recommendations
   */
  async getCareerCoachRecommendations(resumeData, careerProfile = {}, userId = "default_user") {
    authorizeAiOperation(userId, "career_coach");
    const prompt = buildCareerCoachPrompt(resumeData, careerProfile);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {
        readinessScore: 82,
        atsHealthScore: 85,
        headline: "Ready for next career step",
        careerSummary: "Solid technical background with continuous growth potential.",
        actionPlan: [
          {
            id: "act_1",
            title: "Add measurable achievements to work experience",
            category: "Resume",
            priority: "High",
            description: "Include metrics like latency, team size, or efficiency gains."
          }
        ],
        recommendedSkills: [
          { name: "TypeScript", impact: "High", reason: "Widely required" }
        ],
        interviewFocusAreas: ["STAR method preparation"]
      });
      recordAiUsage(userId, "career_coach", AI_CONFIG.analysisModel, 850, true);
      return parsed;
    } catch (err) {
      console.error("Career coach error:", err);
      return {
        readinessScore: 80,
        atsHealthScore: 82,
        headline: "Ready for technical applications",
        careerSummary: "Solid baseline experience.",
        actionPlan: [
          {
            id: "act_1",
            title: "Quantify achievements in resume",
            category: "Resume",
            priority: "High",
            description: "Include clear outcome metrics in bullet points."
          }
        ],
        recommendedSkills: [{ name: "System Design", impact: "High", reason: "Important for technical interviews" }],
        interviewFocusAreas: ["Technical problem-solving communication"]
      };
    }
  },

  /**
   * 20. Job & Role Recommendations
   */
  async getRoleRecommendations(resumeData, userId = "default_user") {
    authorizeAiOperation(userId, "role_recommendations");
    const prompt = buildRoleRecommendationsPrompt(resumeData);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, { recommendations: [] });
      recordAiUsage(userId, "role_recommendations", AI_CONFIG.analysisModel, 700, true);
      return parsed;
    } catch (err) {
      console.error("Role recommendations error:", err);
      return { recommendations: [] };
    }
  },

  /**
   * 21. Career Document Generator (Follow-up, Thank You, Cold Outreach, Resignation)
   */
  async generateCareerDocument(docType, targetCompany, jobTitle, recipientName, userContext, userId = "default_user") {
    authorizeAiOperation(userId, "career_document");
    const prompt = buildCareerDocumentPrompt({ docType, targetCompany, jobTitle, recipientName, userContext });

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, {
        title: "Career Document",
        subject: "Communication",
        content: "Dear Team,\n\nThank you for your time.",
        keyTips: []
      });
      recordAiUsage(userId, "career_document", AI_CONFIG.textModel, 600, true);
      return parsed;
    } catch (err) {
      console.error("Career document generation error:", err);
      throw new Error("Failed to generate career document.");
    }
  },

  /**
   * 22. GitHub Repositories Import & Parsing
   */
  async importGitHubProjects(reposData, userId = "default_user") {
    authorizeAiOperation(userId, "github_import");
    const prompt = buildGitHubProjectsPrompt(reposData);

    try {
      const responseText = await generateAiContent({ prompt, responseMimeType: "application/json" });
      const parsed = safeParseJson(responseText, { projects: [] });
      recordAiUsage(userId, "github_import", AI_CONFIG.textModel, 650, true);
      return parsed;
    } catch (err) {
      console.error("GitHub import error:", err);
      throw new Error("Failed to import GitHub projects.");
    }
  }
};


