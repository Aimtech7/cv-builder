const STORAGE_KEYS = {
  APPLICATIONS: "ai_cv_applications",
  COVER_LETTERS: "ai_cv_cover_letters",
  INTERVIEW_PREP: "ai_cv_interview_preps",
  PROFILE: "ai_cv_career_profile",
  ACTIVITIES: "ai_cv_career_activities",
};

function getLocal(key, fallback = []) {
  try {
    const d = localStorage.getItem(key);
    return d ? JSON.parse(d) : fallback;
  } catch (err) {
    console.error("Error reading localStorage:", key, err);
    return fallback;
  }
}

function setLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error("Error writing localStorage:", key, err);
  }
}

export const APPLICATION_STATUSES = [
  { id: "SAVED", label: "Saved", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300" },
  { id: "PREPARING", label: "Preparing", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200" },
  { id: "APPLIED", label: "Applied", color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200" },
  { id: "SCREENING", label: "Screening", color: "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200" },
  { id: "INTERVIEW", label: "Interview", color: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200" },
  { id: "OFFER", label: "Offer", color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200" },
  { id: "ACCEPTED", label: "Accepted", color: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border-teal-200" },
  { id: "REJECTED", label: "Rejected", color: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200" },
  { id: "WITHDRAWN", label: "Withdrawn", color: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200" },
];

export const CareerApi = {
  // Applications CRUD
  async getApplications(userId) {
    try {
      const res = await fetch(`/api/career/applications?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setLocal(STORAGE_KEYS.APPLICATIONS, json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn("API getApplications network fallback:", err);
    }
    const all = getLocal(STORAGE_KEYS.APPLICATIONS, []);
    return userId ? all.filter((a) => a.userId === userId || a.userEmail === userId) : all;
  },

  async getApplicationById(userId, appId) {
    try {
      const res = await fetch(`/api/career/applications/${appId}?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API getApplicationById fallback:", err);
    }
    const apps = await this.getApplications(userId);
    const found = apps.find((a) => String(a.id) === String(appId));
    if (!found) throw new Error("Application not found");
    return found;
  },

  async saveApplication(userId, appData) {
    try {
      const res = await fetch(`/api/career/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...appData }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API saveApplication fallback:", err);
    }

    const apps = getLocal(STORAGE_KEYS.APPLICATIONS, []);
    const now = new Date().toISOString();
    const existingIndex = apps.findIndex((a) => String(a.id) === String(appData.id));

    if (existingIndex !== -1) {
      const updated = {
        ...apps[existingIndex],
        ...appData,
        userId: userId || appData.userId || "default_user",
        updatedAt: now,
      };
      apps[existingIndex] = updated;
      setLocal(STORAGE_KEYS.APPLICATIONS, apps);
      return updated;
    } else {
      const newApp = {
        id: appData.id || "app_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
        userId: userId || appData.userId || "default_user",
        userEmail: appData.userEmail || userId,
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
          { id: "tl_" + Date.now(), type: "CREATED", title: "Application Saved", date: now, description: "Added to workspace" }
        ],
        createdAt: now,
        updatedAt: now,
      };
      apps.push(newApp);
      setLocal(STORAGE_KEYS.APPLICATIONS, apps);
      return newApp;
    }
  },

  async deleteApplication(userId, appId) {
    try {
      const res = await fetch(`/api/career/applications/${appId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return true;
      }
    } catch (err) {
      console.warn("API deleteApplication fallback:", err);
    }

    const apps = getLocal(STORAGE_KEYS.APPLICATIONS, []);
    const filtered = apps.filter((a) => String(a.id) !== String(appId));
    setLocal(STORAGE_KEYS.APPLICATIONS, filtered);
    return true;
  },

  // Cover Letters CRUD
  async getCoverLetters(userId) {
    try {
      const res = await fetch(`/api/career/cover-letters?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setLocal(STORAGE_KEYS.COVER_LETTERS, json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn("API getCoverLetters fallback:", err);
    }
    const all = getLocal(STORAGE_KEYS.COVER_LETTERS, []);
    return userId ? all.filter((l) => l.userId === userId || l.userEmail === userId) : all;
  },

  async getCoverLetterById(userId, letterId) {
    try {
      const res = await fetch(`/api/career/cover-letters/${letterId}?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API getCoverLetterById fallback:", err);
    }
    const letters = await this.getCoverLetters(userId);
    const found = letters.find((l) => String(l.id) === String(letterId));
    if (!found) throw new Error("Cover letter not found");
    return found;
  },

  async saveCoverLetter(userId, letterData) {
    try {
      const res = await fetch(`/api/career/cover-letters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...letterData }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API saveCoverLetter fallback:", err);
    }

    const letters = getLocal(STORAGE_KEYS.COVER_LETTERS, []);
    const now = new Date().toISOString();
    const existingIndex = letters.findIndex((l) => String(l.id) === String(letterData.id));

    if (existingIndex !== -1) {
      const updated = {
        ...letters[existingIndex],
        ...letterData,
        userId: userId || letterData.userId || "default_user",
        updatedAt: now,
      };
      letters[existingIndex] = updated;
      setLocal(STORAGE_KEYS.COVER_LETTERS, letters);
      return updated;
    } else {
      const newLetter = {
        id: letterData.id || "cl_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
        userId: userId || letterData.userId || "default_user",
        userEmail: letterData.userEmail || userId,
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
      letters.push(newLetter);
      setLocal(STORAGE_KEYS.COVER_LETTERS, letters);
      return newLetter;
    }
  },

  async deleteCoverLetter(userId, letterId) {
    try {
      const res = await fetch(`/api/career/cover-letters/${letterId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return true;
      }
    } catch (err) {
      console.warn("API deleteCoverLetter fallback:", err);
    }

    const letters = getLocal(STORAGE_KEYS.COVER_LETTERS, []);
    const filtered = letters.filter((l) => String(l.id) !== String(letterId));
    setLocal(STORAGE_KEYS.COVER_LETTERS, filtered);
    return true;
  },

  // Interview Prep CRUD
  async getInterviewPreps(userId) {
    try {
      const res = await fetch(`/api/career/interview-prep?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setLocal(STORAGE_KEYS.INTERVIEW_PREP, json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn("API getInterviewPreps fallback:", err);
    }
    const all = getLocal(STORAGE_KEYS.INTERVIEW_PREP, []);
    return userId ? all.filter((p) => p.userId === userId || p.userEmail === userId) : all;
  },

  async getInterviewPrepById(userId, prepId) {
    try {
      const res = await fetch(`/api/career/interview-prep/${prepId}?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API getInterviewPrepById fallback:", err);
    }
    const preps = await this.getInterviewPreps(userId);
    const found = preps.find((p) => String(p.id) === String(prepId));
    if (!found) throw new Error("Interview prep session not found");
    return found;
  },

  async saveInterviewPrep(userId, prepData) {
    try {
      const res = await fetch(`/api/career/interview-prep`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...prepData }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API saveInterviewPrep fallback:", err);
    }

    const preps = getLocal(STORAGE_KEYS.INTERVIEW_PREP, []);
    const now = new Date().toISOString();
    const existingIndex = preps.findIndex((p) => String(p.id) === String(prepData.id));

    if (existingIndex !== -1) {
      const updated = {
        ...preps[existingIndex],
        ...prepData,
        userId: userId || prepData.userId || "default_user",
        updatedAt: now,
      };
      preps[existingIndex] = updated;
      setLocal(STORAGE_KEYS.INTERVIEW_PREP, preps);
      return updated;
    } else {
      const newPrep = {
        id: prepData.id || "prep_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6),
        userId: userId || prepData.userId || "default_user",
        userEmail: prepData.userEmail || userId,
        jobApplicationId: prepData.jobApplicationId || null,
        resumeId: prepData.resumeId || null,
        company: prepData.company || "Target Company",
        jobTitle: prepData.jobTitle || "Position",
        interviewType: prepData.interviewType || "Behavioral",
        questions: prepData.questions || [],
        notes: prepData.notes || "",
        createdAt: now,
        updatedAt: now,
      };
      preps.push(newPrep);
      setLocal(STORAGE_KEYS.INTERVIEW_PREP, preps);
      return newPrep;
    }
  },

  async deleteInterviewPrep(userId, prepId) {
    try {
      const res = await fetch(`/api/career/interview-prep/${prepId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return true;
      }
    } catch (err) {
      console.warn("API deleteInterviewPrep fallback:", err);
    }

    const preps = getLocal(STORAGE_KEYS.INTERVIEW_PREP, []);
    const filtered = preps.filter((p) => String(p.id) !== String(prepId));
    setLocal(STORAGE_KEYS.INTERVIEW_PREP, filtered);
    return true;
  },

  // Career Profile
  async getCareerProfile(userId) {
    try {
      const res = await fetch(`/api/career/profile?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setLocal(STORAGE_KEYS.PROFILE, json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn("API getCareerProfile fallback:", err);
    }
    return getLocal(STORAGE_KEYS.PROFILE, {
      userId: userId || "default_user",
      targetJobTitle: "Full Stack Engineer",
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
    });
  },

  async saveCareerProfile(userId, profileData) {
    try {
      const res = await fetch(`/api/career/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...profileData }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) return json.data;
      }
    } catch (err) {
      console.warn("API saveCareerProfile fallback:", err);
    }
    const current = await this.getCareerProfile(userId);
    const updated = { ...current, ...profileData, userId: userId || "default_user", updatedAt: new Date().toISOString() };
    setLocal(STORAGE_KEYS.PROFILE, updated);
    return updated;
  },

  // Activities
  async getActivities(userId) {
    try {
      const res = await fetch(`/api/career/activities?userId=${encodeURIComponent(userId || "default_user")}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setLocal(STORAGE_KEYS.ACTIVITIES, json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn("API getActivities fallback:", err);
    }
    const all = getLocal(STORAGE_KEYS.ACTIVITIES, []);
    return userId ? all.filter((act) => act.userId === userId || act.userEmail === userId) : all;
  },

  // AI Actions for Cover Letter & Interview Prep
  async generateAiCoverLetter(params, userId) {
    const res = await fetch(`/api/ai/generate-cover-letter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ params, userId: userId || "default_user" }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to generate cover letter.");
    }
    return json.data;
  },

  async generateAiInterviewPrep(params, userId) {
    const res = await fetch(`/api/ai/generate-interview-prep`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ params, userId: userId || "default_user" }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to generate interview questions.");
    }
    return json.data;
  },

  async tailorResume(resumeData, jobDescription, userId) {
    const res = await fetch(`/api/ai/tailor-resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeData, jobDescription, userId: userId || "default_user" }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to analyze and tailor resume.");
    }
    return json.data;
  }
};
