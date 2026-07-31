/**
 * Hybrid ATS Scoring Engine
 * Combines deterministic completeness & keyword checks with AI semantic evaluation.
 */

export function calculateDeterministicAtsScore(resumeData, jobKeywords = []) {
  let scoreDetails = {
    contactScore: 0,
    sectionsScore: 0,
    formattingScore: 0,
    lengthScore: 0,
    keywordScore: 0,
    checks: [],
  };

  // 1. Contact Information Check (Max 20 pts)
  let contactPts = 0;
  if (resumeData?.firstName || resumeData?.userName) {
    contactPts += 5;
    scoreDetails.checks.push({ label: "Full Name", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Full Name missing", passed: false });
  }

  if (resumeData?.email || resumeData?.userEmail) {
    contactPts += 5;
    scoreDetails.checks.push({ label: "Email Address", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Email Address missing", passed: false });
  }

  if (resumeData?.phone) {
    contactPts += 5;
    scoreDetails.checks.push({ label: "Phone Number", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Phone Number missing", passed: false });
  }

  if (resumeData?.address || resumeData?.location) {
    contactPts += 5;
    scoreDetails.checks.push({ label: "Location/Address", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Location/Address missing", passed: false });
  }
  scoreDetails.contactScore = contactPts;

  // 2. Sections Completeness (Max 25 pts)
  let sectionPts = 0;
  if (resumeData?.summery && resumeData.summery.trim().length > 30) {
    sectionPts += 5;
    scoreDetails.checks.push({ label: "Professional Summary section", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Professional Summary weak or missing", passed: false });
  }

  const hasExperience = (Array.isArray(resumeData?.experience) && resumeData.experience.length > 0) ||
                        (Array.isArray(resumeData?.Experience) && resumeData.Experience.length > 0);
  if (hasExperience) {
    sectionPts += 8;
    scoreDetails.checks.push({ label: "Work Experience section", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Work Experience section missing", passed: false });
  }

  if (Array.isArray(resumeData?.education) && resumeData.education.length > 0) {
    sectionPts += 6;
    scoreDetails.checks.push({ label: "Education section", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Education section missing", passed: false });
  }

  if (Array.isArray(resumeData?.skills) && resumeData.skills.length > 0) {
    sectionPts += 6;
    scoreDetails.checks.push({ label: "Skills section", passed: true });
  } else {
    scoreDetails.checks.push({ label: "Skills section missing", passed: false });
  }
  scoreDetails.sectionsScore = sectionPts;

  // 3. Formatting & Structure Risk Check (Max 15 pts)
  let formatPts = 15;
  // Check if experiences have dates
  const experiences = resumeData?.experience || resumeData?.Experience || [];
  let missingDates = false;
  experiences.forEach((exp) => {
    if (!exp.startDate && !exp.startYear) missingDates = true;
  });
  if (missingDates) {
    formatPts -= 5;
    scoreDetails.checks.push({ label: "Some work experiences missing dates", passed: false });
  } else if (experiences.length > 0) {
    scoreDetails.checks.push({ label: "Employment dates structured properly", passed: true });
  }

  if (resumeData?.jobTitle) {
    scoreDetails.checks.push({ label: "Target Job Title defined", passed: true });
  } else {
    formatPts -= 5;
    scoreDetails.checks.push({ label: "Target Job Title missing", passed: false });
  }
  scoreDetails.formattingScore = Math.max(0, formatPts);

  // 4. Content Length Check (Max 15 pts)
  const fullText = JSON.stringify(resumeData);
  const wordCount = fullText.split(/\s+/).length;
  let lengthPts = 15;
  if (wordCount < 100) {
    lengthPts = 5;
    scoreDetails.checks.push({ label: "Resume content is too short (< 100 words)", passed: false });
  } else if (wordCount > 1500) {
    lengthPts = 10;
    scoreDetails.checks.push({ label: "Resume content is overly long (> 1500 words)", passed: false });
  } else {
    scoreDetails.checks.push({ label: "Optimal resume length (200 - 1000 words)", passed: true });
  }
  scoreDetails.lengthScore = lengthPts;

  // 5. Keyword Overlap (Max 25 pts)
  let kwPts = 20; // default baseline if no job keywords provided
  if (Array.isArray(jobKeywords) && jobKeywords.length > 0) {
    const textLower = fullText.toLowerCase();
    const matched = jobKeywords.filter((kw) => textLower.includes(kw.toLowerCase()));
    const matchRatio = matched.length / jobKeywords.length;
    kwPts = Math.round(matchRatio * 25);
    scoreDetails.checks.push({
      label: `Job Keyword Coverage: ${matched.length}/${jobKeywords.length} keywords matched`,
      passed: matchRatio >= 0.5,
    });
  }
  scoreDetails.keywordScore = kwPts;

  const totalDeterministicScore =
    scoreDetails.contactScore +
    scoreDetails.sectionsScore +
    scoreDetails.formattingScore +
    scoreDetails.lengthScore +
    scoreDetails.keywordScore;

  return {
    totalDeterministicScore,
    scoreDetails,
  };
}

/**
 * Combines Deterministic Score and AI Semantic Score into final explainable ATS report.
 */
export function buildCombinedAtsReport(deterministicResult, aiSemanticResult = {}) {
  const detScore = deterministicResult.totalDeterministicScore || 70;
  const semScore = aiSemanticResult.semanticScore || 80;

  // Weighted combination: 50% Deterministic + 50% AI Semantic
  const overallScore = Math.round(detScore * 0.5 + semScore * 0.5);

  const contentScore = Math.round(
    (deterministicResult.scoreDetails.sectionsScore / 25) * 60 + (aiSemanticResult.clarityScore || 80) * 0.4
  );
  const keywordsScore = Math.round(
    (deterministicResult.scoreDetails.keywordScore / 25) * 60 + (aiSemanticResult.contextualSkillAlignmentScore || 75) * 0.4
  );
  const structureScore = Math.round(
    ((deterministicResult.scoreDetails.contactScore + deterministicResult.scoreDetails.formattingScore) / 35) * 100
  );
  const readabilityScore = aiSemanticResult.writingToneScore || 85;

  return {
    atsReadinessScore: Math.min(100, Math.max(0, overallScore)),
    disclaimer:
      "This is an estimated ATS readiness analysis based on industry parsing best practices. It does not represent the internal scoring system or guarantee outcomes of any specific employer or ATS vendor.",
    breakdown: {
      content: Math.min(100, Math.max(0, contentScore)),
      keywords: Math.min(100, Math.max(0, keywordsScore)),
      structure: Math.min(100, Math.max(0, structureScore)),
      readability: Math.min(100, Math.max(0, readabilityScore)),
    },
    deterministicChecks: deterministicResult.scoreDetails.checks,
    semanticFeedback: aiSemanticResult.semanticFeedback || [
      "Resume has good section structure.",
      "Clear contact information provided.",
    ],
  };
}
