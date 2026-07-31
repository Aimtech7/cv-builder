import { SYSTEM_SAFETY_DIRECTIVES, wrapUntrustedJobDescription, wrapUntrustedResumeData } from "./safety.js";

/**
 * Summary Prompt - Generates 3 options (Concise, Professional, Impact-focused)
 */
export function buildSummaryPrompt(resumeData, targetJobTitle = "") {
  const jobTitle = targetJobTitle || resumeData?.jobTitle || "Professional";
  const userSummary = resumeData?.summery || "";
  const skills = Array.isArray(resumeData?.skills)
    ? resumeData.skills.map((s) => (typeof s === "string" ? s : s.name)).filter(Boolean).join(", ")
    : "";
  const experienceTitles = Array.isArray(resumeData?.experience)
    ? resumeData.experience.map((e) => `${e.title || e.positionTitle} at ${e.companyName || e.company}`).filter(Boolean).join("; ")
    : "";

  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Generate 3 distinct professional summary options for a candidate applying as "${jobTitle}".
Candidate Background Context:
- Current Job Title: ${jobTitle}
- Existing Summary Draft: "${userSummary}"
- Key Skills: ${skills || "Not specified"}
- Past Experience: ${experienceTitles || "Not specified"}

FORMAT: Return ONLY a valid JSON array of 3 objects with keys "level" (e.g., "Concise", "Professional", "Impact-Focused") and "summary" (3-4 concise lines).

JSON Format Example:
[
  {
    "level": "Concise",
    "summary": "Detail-oriented Software Developer with a background in modern web tech..."
  },
  {
    "level": "Professional",
    "summary": "Results-driven Software Engineer with proven expertise in building scalable applications..."
  },
  {
    "level": "Impact-Focused",
    "summary": "Dynamic developer focused on delivering high-performance solutions and collaborating with cross-functional teams..."
  }
]`;
}

/**
 * Experience Enhancer Prompt
 */
export function buildExperiencePrompt(positionTitle, companyName, workSummary) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Enhance the following work experience summary/bullets for the role of "${positionTitle}" at "${companyName}".
Original Description:
"${workSummary}"

REQUIREMENTS:
1. Elevate the tone using strong action verbs (e.g., Architected, Spearheaded, Optimized, Streamlined).
2. Format as clean HTML string containing an <ul> with 3 to 5 <li> bullet points.
3. PRESERVE ALL FACTS. Do NOT invent revenue numbers, team sizes, or percentages not mentioned in the original text. If suggesting a metric location, use "[X%]" or "[measurable outcome]".

Return JSON:
{
  "enhancedHtml": "<ul><li>...</li></ul>",
  "keyChangesSummary": "Upgraded verbs to high-impact terminology and structured responsibilities into clear bullet points."
}`;
}

/**
 * Bullet Generator Prompt
 */
export function buildBulletsPrompt(jobTitle, company, rawDetails) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Generate 4-5 high-impact resume bullet points using the Action + Task + Outcome structure for "${jobTitle}" at "${company}".
Provided Facts/Notes:
"${rawDetails}"

REQUIREMENTS:
- Do NOT invent fake revenue figures or metrics. Use "[X%]" or "[measurable result]" if user metrics are missing.
- Return JSON array of strings:
{
  "bullets": [
    "Architected and deployed responsive front-end components...",
    "Collaborated with cross-functional engineering teams..."
  ]
}`;
}

/**
 * Project Description Enhancer Prompt
 */
export function buildProjectPrompt(projectName, role, techStack, description) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Improve the project description for "${projectName}" (Role: ${role || "Contributor"}, Tech: ${techStack || "N/A"}).
Current Description:
"${description}"

REQUIREMENTS:
- Rewrite to emphasize technical problem-solving, architecture, and features.
- Do NOT invent GitHub stars, app downloads, revenue, or team size.
- Return JSON:
{
  "enhancedDescription": "...",
  "bulletPoints": ["...", "..."]
}`;
}

/**
 * Reusable AI Writing Assistant Prompt
 */
export function buildTextImprovementPrompt(text, actionType = "improve") {
  let instruction = "Improve the clarity, professional tone, and phrasing of the following text:";
  if (actionType === "shorten") instruction = "Make the following text more concise without losing key facts:";
  if (actionType === "professional") instruction = "Rewrite the following text in an executive, high-impact professional tone:";
  if (actionType === "concise") instruction = "Eliminate fluff and wordiness from the following text:";
  if (actionType === "bullets") instruction = "Convert the following text into 3-4 professional resume bullet points:";
  if (actionType === "grammar") instruction = "Fix all grammar, spelling, punctuation, and phrasing issues in the text:";

  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: ${instruction}
Input Text:
"${text}"

REQUIREMENTS:
- Do NOT invent facts, metrics, or credentials.
- Return JSON:
{
  "improvedText": "..."
}`;
}

/**
 * Full Resume Review Prompt
 */
export function buildResumeReviewPrompt(resumeData) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Perform a comprehensive professional review of the provided resume content.
${wrapUntrustedResumeData(resumeData)}

EVALUATE:
1. Clarity & Readability
2. Tone & Professionalism
3. Conciseness & Avoidance of Repetition
4. Bullet Quality & Action Verb Usage
5. Section Completeness & Organization
6. Skills Presentation & Relevance

Return JSON in this format:
{
  "overallScore": 85,
  "summary": "Overall strong resume with clear technical skills, but experience descriptions could use stronger action verbs.",
  "categories": {
    "strong": ["Clear layout and contact information", "Relevant skill categorization"],
    "needsImprovement": ["Work experience descriptions rely on passive phrasing", "Project descriptions lack details on tech stack"],
    "missing": ["Quantifiable metrics in bullet points", "LinkedIn profile link"],
    "recommendations": [
      "Replace passive verbs like 'worked on' with active verbs like 'engineered' or 'implemented'",
      "Add repository links or live demo links to top projects"
    ]
  }
}`;
}

/**
 * Job Description Analyzer Prompt
 */
export function buildJobAnalysisPrompt(jobDescription) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Extract structured metadata from the target job description.
${wrapUntrustedJobDescription(jobDescription)}

Return JSON:
{
  "jobTitle": "Extracted job title",
  "company": "Company name if mentioned, otherwise 'Target Employer'",
  "seniority": "Entry Level / Mid Level / Senior / Lead",
  "requiredSkills": ["Skill 1", "Skill 2"],
  "preferredSkills": ["Skill A", "Skill B"],
  "toolsAndTech": ["Tool 1", "Framework 2"],
  "responsibilities": ["Responsibility 1", "Responsibility 2"],
  "qualifications": ["Qualification 1", "Qualification 2"],
  "experienceExpectations": "e.g. 3-5 years experience",
  "keywords": ["Keyword 1", "Keyword 2", "Keyword 3"],
  "domainTerminology": ["Industry term 1", "Industry term 2"]
}`;
}

/**
 * Resume to Job Matching & Score Prompt
 */
export function buildJobMatchPrompt(resumeData, jobDescription) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Compare candidate's resume against the target job description and estimate match scores.
${wrapUntrustedResumeData(resumeData)}
${wrapUntrustedJobDescription(jobDescription)}

Return JSON:
{
  "overallMatchScore": 78,
  "breakdown": {
    "skillsMatch": 80,
    "keywordCoverage": 75,
    "experienceAlignment": 78,
    "educationAlignment": 85
  },
  "matchedSkills": ["Skill 1", "Skill 2"],
  "missingSkills": ["Skill X", "Skill Y"],
  "matchedKeywords": ["Keyword 1"],
  "missingKeywords": ["Keyword A", "Keyword B"],
  "strengths": ["Strong match on core front-end experience"],
  "weaknesses": ["Lacks mentioned containerization/DevOps experience"],
  "recommendations": [
    "Highlight experience with state management if applicable",
    "Tailor project section to reflect requested architecture skills"
  ]
}`;
}

/**
 * ATS Semantic Analysis Prompt
 */
export function buildAtsSemanticPrompt(resumeData, jobDescription = "") {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Evaluate the semantic ATS readiness of the resume content${jobDescription ? " against the provided job description" : ""}.
${wrapUntrustedResumeData(resumeData)}
${jobDescription ? wrapUntrustedJobDescription(jobDescription) : ""}

Return JSON:
{
  "semanticScore": 82,
  "experienceRelevance": "High alignment with technical role requirements",
  "writingToneScore": 88,
  "clarityScore": 84,
  "contextualSkillAlignmentScore": 76,
  "semanticFeedback": [
    "Bullet points in experience section use strong action verbs.",
    "Skill names align closely with standard industry nomenclature."
  ]
}`;
}

/**
 * Skill Gap Analysis Prompt
 */
export function buildSkillGapPrompt(resumeData, jobDescription) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Perform a detailed skill gap analysis comparing candidate's resume with the job requirements.
${wrapUntrustedResumeData(resumeData)}
${wrapUntrustedJobDescription(jobDescription)}

CRITICAL: DO NOT tell users to claim skills they do not possess.
Suggest learning paths or emphasizing related experience if they actually have it.

Return JSON:
{
  "matchedSkills": ["React", "JavaScript", "Tailwind CSS"],
  "potentialGaps": ["Docker", "Kubernetes", "GraphQL"],
  "weaklyDemonstratedSkills": ["TypeScript (listed in skills but not highlighted in projects)"],
  "suggestedLearningAreas": [
    "Containerization fundamentals (Docker)",
    "CI/CD pipeline configuration"
  ],
  "advice": "If you have hands-on experience with Docker or CI/CD from side projects, consider adding those details. If not, consider reviewing those topics before technical interviews."
}`;
}

/**
 * Skills Suggestion Prompt
 */
export function buildSkillsSuggestionPrompt(resumeData, jobDescription = "") {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Analyze candidate's resume${jobDescription ? " and target job description" : ""} to provide skill recommendations.
${wrapUntrustedResumeData(resumeData)}
${jobDescription ? wrapUntrustedJobDescription(jobDescription) : ""}

IMPORTANT: Differentiate clearly between:
1. Skills demonstrated by candidate's resume experience & projects
2. Skills commonly requested for this target job/role that are currently missing from candidate's skills list

Return JSON:
{
  "demonstratedSkills": [
    {"name": "Skill 1", "rating": 5, "reason": "Demonstrated in Experience section"}
  ],
  "requestedRoleSkills": [
    {"name": "Skill A", "rating": 4, "reason": "Frequently requested for this target position"}
  ]
}`;
}

/**
 * Resume Tailoring Prompt
 */
export function buildTailoringPrompt(resumeData, jobDescription) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Generate suggested section-by-section improvements to tailor candidate's resume for the target job description.
${wrapUntrustedResumeData(resumeData)}
${wrapUntrustedJobDescription(jobDescription)}

REQUIREMENTS:
- For summary, experience, skills, and projects, generate proposed text improvements.
- PRESERVE FACTUAL INTEGRITY. Do not invent fake companies, dates, or degrees.
- Show clear ORIGINAL vs SUGGESTED comparison.

Return JSON:
{
  "targetJobTitle": "Software Developer",
  "summarySuggestion": {
    "original": "${resumeData?.summery || ""}",
    "suggested": "Reframed summary highlighting matching tech stack...",
    "reason": "Aligns summary keywords directly with requested job criteria."
  },
  "experienceSuggestions": [
    {
      "id": "exp_0",
      "company": "Company Name",
      "original": "Original description...",
      "suggested": "Enhanced description with matching terminology...",
      "reason": "Emphasizes relevant responsibilities"
    }
  ],
  "skillsSuggestions": {
    "suggestedToAdd": [
      {"name": "Skill X", "category": "Technical", "note": "Add ONLY if candidate possesses this skill"}
    ]
  }
}`;
}

/**
 * Cover Letter Generation Prompt (Phase 6)
 */
export function buildCoverLetterPrompt({
  resumeData,
  jobDescription,
  company,
  jobTitle,
  tone = "Professional",
  length = "Standard",
  recipientName = "Hiring Manager",
  recipientTitle = "Recruitment Manager",
}) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Draft a compelling, personalized cover letter for the role of "${jobTitle}" at "${company || "Target Company"}".
Recipient: ${recipientName} (${recipientTitle})
Target Tone: ${tone}
Target Length: ${length}

CANDIDATE RESUME INFORMATION:
${wrapUntrustedResumeData(resumeData)}

${jobDescription ? wrapUntrustedJobDescription(jobDescription) : "JOB DESCRIPTION: Not specified"}

STRICT GROUNDING DIRECTIVES:
- Do NOT invent degrees, companies, past employer names, certifications, skills, or years of experience that do not exist in the candidate's resume or profile.
- Frame candidate's real achievements and technical skills directly to align with the job expectations.
- Maintain the specified tone (${tone}) and length (${length}).

Return JSON in this format:
{
  "subject": "Application for ${jobTitle} - ${resumeData?.firstName || "Candidate"} ${resumeData?.lastName || ""}",
  "salutation": "Dear ${recipientName},",
  "opening": "I am writing to express my strong interest in the ${jobTitle} position at ${company || "your organization"}...",
  "bodyParagraphs": [
    "Paragraph 1 highlighting candidate's core background and alignment with key requirements...",
    "Paragraph 2 highlighting specific project/experience achievements from the resume..."
  ],
  "closing": "Thank you for considering my application. I look forward to discussing how my experience aligns with your team's goals.",
  "signOff": "Sincerely,\n${resumeData?.firstName || "Candidate"} ${resumeData?.lastName || ""}"
}`;
}

/**
 * AI Interview Preparation Prompt (Phase 6)
 */
export function buildInterviewPrepPrompt({
  resumeData,
  jobDescription,
  jobTitle,
  company,
  interviewType = "Behavioral",
}) {
  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Generate 5 tailored interview preparation questions and guidance for candidate interviewing for "${jobTitle}" at "${company || "Target Employer"}".
Interview Category: ${interviewType}

CANDIDATE RESUME:
${wrapUntrustedResumeData(resumeData)}

${jobDescription ? wrapUntrustedJobDescription(jobDescription) : ""}

REQUIREMENTS:
- Generate questions specific to ${interviewType} focus area (Behavioral, Technical, Role-Specific, or General).
- Provide STAR framework guidance (Situation, Task, Action, Result) for behavioral questions, utilizing candidate's real resume details where appropriate.
- Do NOT invent fake qualifications or fake experience stories for the candidate.

Return JSON in this format:
{
  "questions": [
    {
      "id": "q1",
      "category": "${interviewType}",
      "question": "Can you walk me through a complex technical challenge you faced in your recent project and how you resolved it?",
      "guidance": "Focus on your technical problem-solving methodology, team collaboration, and measurable outcome.",
      "starAnswer": {
        "situation": "Describe the project or system context...",
        "task": "Explain your specific responsibility or challenge...",
        "action": "Detail the technical steps and decisions you made...",
        "result": "Highlight the positive output, efficiency gain, or resolution..."
      },
      "sampleAnswer": "In my role as ${jobTitle}, I encountered..."
    }
  ]
}`;
}

/**
 * Bullet Points / Description Rewrite Prompt
 */
export function buildBulletRewritePrompt({ text, style = "impact", jobTitle = "", company = "" }) {
  let styleInstruction = "Rewrite the description to maximize professional impact with strong action verbs and measurable outcome placeholders.";
  if (style === "concise") {
    styleInstruction = "Rewrite the description to be extremely punchy, direct, and concise, eliminating fluff while keeping key technical verbs.";
  } else if (style === "executive") {
    styleInstruction = "Rewrite the description using high-level executive and strategic terminology emphasizing ownership and leadership.";
  }

  return `${SYSTEM_SAFETY_DIRECTIVES}

TASK: Provide 3 distinct, high-quality, professional rewrites for the following resume description text area:
Original Text: "${text}"
Target Job Context: ${jobTitle || "Professional"} ${company ? `at ${company}` : ""}
Style Focus: ${styleInstruction}

REQUIREMENTS:
1. Generate 3 distinct rewrite options:
   - Option 1: "Impact & Metric Driven" (Uses strong action verbs + metric placeholders like [X%], [Y] hrs, or $[Z]K)
   - Option 2: "Executive & Action-Oriented" (Uses high-level professional vocabulary highlighting ownership)
   - Option 3: "Concise & ATS-Optimized" (Clean, direct bullet points optimized for scanner readability)
2. PRESERVE FACTUAL INTEGRITY. Do NOT invent specific company names, fake certifications, or unmentioned technologies.
3. Return both clean plain text and clean HTML string (e.g. <ul><li>...</li></ul> if multi-bullet, or plain text string if short description).

Return JSON format:
{
  "original": "${text}",
  "suggestions": [
    {
      "id": "s1",
      "styleLabel": "Impact & Metric Driven",
      "text": "Engineered high-throughput API endpoints resulting in a [X%] reduction in latency...",
      "html": "<ul><li>Engineered high-throughput API endpoints...</li></ul>"
    },
    {
      "id": "s2",
      "styleLabel": "Executive & Action-Oriented",
      "text": "Spearheaded front-end architecture refactoring to align with modern design system standards...",
      "html": "<ul><li>Spearheaded front-end architecture refactoring...</li></ul>"
    },
    {
      "id": "s3",
      "styleLabel": "Concise & ATS-Optimized",
      "text": "Architected and deployed responsive UI components, improving maintainability and performance...",
      "html": "<ul><li>Architected and deployed responsive UI components...</li></ul>"
    }
  ]
}
`;
}


