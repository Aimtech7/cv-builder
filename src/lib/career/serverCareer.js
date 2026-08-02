import fs from "fs";
import path from "path";

const DATA_FILE_PATH = path.join(process.cwd(), "data-career-store.json");

function loadCareerStore() {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      const initial = {
        applications: [],
        coverLetters: [],
        interviewPreps: [],
        profiles: {},
        activities: [],
      };
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initial, null, 2));
      return initial;
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading career store file:", err);
    return {
      applications: [],
      coverLetters: [],
      interviewPreps: [],
      profiles: {},
      activities: [],
    };
  }
}

function saveCareerStore(store) {
  try {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(store, null, 2));
  } catch (err) {
    console.error("Error saving career store file:", err);
  }
}

// Applications
export function getUserApplications(userId) {
  const store = loadCareerStore();
  const id = userId || "default_user";
  return (store.applications || []).filter((a) => a.userId === id || a.userEmail === id);
}

export function getApplicationById(userId, appId) {
  const apps = getUserApplications(userId);
  const found = apps.find((a) => String(a.id) === String(appId));
  if (!found) {
    throw new Error("Application not found or unauthorized.");
  }
  return found;
}

export function saveApplication(userId, appData) {
  const store = loadCareerStore();
  const uid = userId || appData.userId || appData.userEmail || "default_user";
  store.applications = store.applications || [];

  const now = new Date().toISOString();
  const existingIndex = store.applications.findIndex(
    (a) => String(a.id) === String(appData.id)
  );

  if (existingIndex !== -1) {
    // Check ownership
    const existing = store.applications[existingIndex];
    if (existing.userId && existing.userId !== uid && existing.userEmail !== uid) {
      throw new Error("Unauthorized: Cannot modify another user's application.");
    }
    const updated = {
      ...existing,
      ...appData,
      userId: uid,
      updatedAt: now,
    };
    store.applications[existingIndex] = updated;
    saveCareerStore(store);
    return updated;
  } else {
    const newApp = {
      id: appData.id || "app_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
      userId: uid,
      userEmail: appData.userEmail || uid,
      company: appData.company || "Untitled Company",
      jobTitle: appData.jobTitle || "Untitled Position",
      location: appData.location || "",
      workMode: appData.workMode || "Remote",
      jobUrl: appData.jobUrl || "",
      source: appData.source || "Direct",
      jobDescription: appData.jobDescription || "",
      status: appData.status || "SAVED",
      appliedAt: appData.appliedAt || null,
      deadline: appData.deadline || null,
      interviewDate: appData.interviewDate || null,
      salaryMin: appData.salaryMin || "",
      salaryMax: appData.salaryMax || "",
      currency: appData.currency || "KES",
      resumeId: appData.resumeId || null,
      coverLetterId: appData.coverLetterId || null,
      notes: appData.notes || "",
      timeline: appData.timeline || [
        {
          id: "tl_" + Date.now(),
          type: "STATUS_CHANGED",
          title: "Application Saved",
          date: now,
          description: "Saved application details to career workspace.",
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    store.applications.push(newApp);
    saveCareerStore(store);
    return newApp;
  }
}

export function deleteApplication(userId, appId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  store.applications = store.applications || [];

  const index = store.applications.findIndex(
    (a) => String(a.id) === String(appId)
  );

  if (index === -1) {
    throw new Error("Application not found.");
  }

  const app = store.applications[index];
  if (app.userId && app.userId !== uid && app.userEmail !== uid) {
    throw new Error("Unauthorized: Cannot delete another user's application.");
  }

  store.applications.splice(index, 1);
  saveCareerStore(store);
  return { success: true };
}

// Cover Letters
export function getUserCoverLetters(userId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  return (store.coverLetters || []).filter((cl) => cl.userId === uid || cl.userEmail === uid);
}

export function getCoverLetterById(userId, letterId) {
  const letters = getUserCoverLetters(userId);
  const found = letters.find((l) => String(l.id) === String(letterId));
  if (!found) {
    throw new Error("Cover letter not found or unauthorized.");
  }
  return found;
}

export function saveCoverLetter(userId, letterData) {
  const store = loadCareerStore();
  const uid = userId || letterData.userId || letterData.userEmail || "default_user";
  store.coverLetters = store.coverLetters || [];

  const now = new Date().toISOString();
  const existingIndex = store.coverLetters.findIndex(
    (l) => String(l.id) === String(letterData.id)
  );

  if (existingIndex !== -1) {
    const existing = store.coverLetters[existingIndex];
    if (existing.userId && existing.userId !== uid && existing.userEmail !== uid) {
      throw new Error("Unauthorized: Cannot modify another user's cover letter.");
    }
    const updated = {
      ...existing,
      ...letterData,
      userId: uid,
      updatedAt: now,
    };
    store.coverLetters[existingIndex] = updated;
    saveCareerStore(store);
    return updated;
  } else {
    const newLetter = {
      id: letterData.id || "cl_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
      userId: uid,
      userEmail: letterData.userEmail || uid,
      title: letterData.title || "Cover Letter",
      jobApplicationId: letterData.jobApplicationId || null,
      resumeId: letterData.resumeId || null,
      company: letterData.company || "",
      jobTitle: letterData.jobTitle || "",
      recipientName: letterData.recipientName || "Hiring Manager",
      recipientTitle: letterData.recipientTitle || "Recruitment Lead",
      tone: letterData.tone || "Professional",
      length: letterData.length || "Standard",
      content: letterData.content || "",
      templateId: letterData.templateId || "modern",
      createdAt: now,
      updatedAt: now,
    };
    store.coverLetters.push(newLetter);
    saveCareerStore(store);
    return newLetter;
  }
}

export function deleteCoverLetter(userId, letterId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  store.coverLetters = store.coverLetters || [];

  const index = store.coverLetters.findIndex(
    (l) => String(l.id) === String(letterId)
  );

  if (index === -1) {
    throw new Error("Cover letter not found.");
  }

  const cl = store.coverLetters[index];
  if (cl.userId && cl.userId !== uid && cl.userEmail !== uid) {
    throw new Error("Unauthorized: Cannot delete another user's cover letter.");
  }

  store.coverLetters.splice(index, 1);
  saveCareerStore(store);
  return { success: true };
}

// Interview Prep
export function getUserInterviewPreps(userId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  return (store.interviewPreps || []).filter((ip) => ip.userId === uid || ip.userEmail === uid);
}

export function getInterviewPrepById(userId, prepId) {
  const preps = getUserInterviewPreps(userId);
  const found = preps.find((p) => String(p.id) === String(prepId));
  if (!found) {
    throw new Error("Interview prep not found or unauthorized.");
  }
  return found;
}

export function saveInterviewPrep(userId, prepData) {
  const store = loadCareerStore();
  const uid = userId || prepData.userId || prepData.userEmail || "default_user";
  store.interviewPreps = store.interviewPreps || [];

  const now = new Date().toISOString();
  const existingIndex = store.interviewPreps.findIndex(
    (p) => String(p.id) === String(prepData.id)
  );

  if (existingIndex !== -1) {
    const existing = store.interviewPreps[existingIndex];
    if (existing.userId && existing.userId !== uid && existing.userEmail !== uid) {
      throw new Error("Unauthorized: Cannot modify another user's interview prep.");
    }
    const updated = {
      ...existing,
      ...prepData,
      userId: uid,
      updatedAt: now,
    };
    store.interviewPreps[existingIndex] = updated;
    saveCareerStore(store);
    return updated;
  } else {
    const newPrep = {
      id: prepData.id || "prep_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
      userId: uid,
      userEmail: prepData.userEmail || uid,
      jobApplicationId: prepData.jobApplicationId || null,
      resumeId: prepData.resumeId || null,
      company: prepData.company || "Company",
      jobTitle: prepData.jobTitle || "Role",
      interviewType: prepData.interviewType || "Behavioral",
      questions: prepData.questions || [],
      notes: prepData.notes || "",
      createdAt: now,
      updatedAt: now,
    };
    store.interviewPreps.push(newPrep);
    saveCareerStore(store);
    return newPrep;
  }
}

export function deleteInterviewPrep(userId, prepId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  store.interviewPreps = store.interviewPreps || [];

  const index = store.interviewPreps.findIndex(
    (p) => String(p.id) === String(prepId)
  );

  if (index === -1) {
    throw new Error("Interview prep not found.");
  }

  const prep = store.interviewPreps[index];
  if (prep.userId && prep.userId !== uid && prep.userEmail !== uid) {
    throw new Error("Unauthorized: Cannot delete another user's interview prep.");
  }

  store.interviewPreps.splice(index, 1);
  saveCareerStore(store);
  return { success: true };
}

// Career Profile
export function getCareerProfile(userId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  return store.profiles?.[uid] || {
    userId: uid,
    targetJobTitle: "Full Stack Software Engineer",
    careerLevel: "Mid-Senior Level",
    preferredIndustries: "Technology, FinTech, Software",
    preferredLocations: "Nairobi, Hybrid, Remote",
    employmentTypes: "Full-time",
    skills: "React, Node.js, TypeScript, Python, PostgreSQL, REST APIs",
    yearsExperience: "4",
    workPreference: "Remote / Hybrid",
    salaryPreference: "KES 250,000 - 400,000 / month",
    careerGoals: "Aiming for Senior/Lead Engineer role in high-growth product engineering.",
    updatedAt: new Date().toISOString(),
  };
}

export function saveCareerProfile(userId, profileData) {
  const store = loadCareerStore();
  const uid = userId || profileData.userId || "default_user";
  store.profiles = store.profiles || {};

  const updated = {
    ...getCareerProfile(uid),
    ...profileData,
    userId: uid,
    updatedAt: new Date().toISOString(),
  };

  store.profiles[uid] = updated;
  saveCareerStore(store);
  return updated;
}

// Activities
export function getUserActivities(userId) {
  const store = loadCareerStore();
  const uid = userId || "default_user";
  return (store.activities || [])
    .filter((act) => act.userId === uid || act.userEmail === uid)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function logCareerActivity(userId, activityData) {
  const store = loadCareerStore();
  const uid = userId || activityData.userId || "default_user";
  store.activities = store.activities || [];

  const newActivity = {
    id: "act_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
    userId: uid,
    userEmail: activityData.userEmail || uid,
    type: activityData.type || "GENERAL",
    title: activityData.title || "Career Action",
    description: activityData.description || "",
    timestamp: new Date().toISOString(),
  };

  store.activities.push(newActivity);
  saveCareerStore(store);
  return newActivity;
}
