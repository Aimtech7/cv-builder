import { normalizeResumeData } from './resumeModel.js';

const PUBLIC_RESUMES_KEY = 'ai_cv_public_resumes';
const PUBLIC_ANALYTICS_KEY = 'ai_cv_public_analytics';
const PUBLIC_PORTFOLIOS_KEY = 'ai_cv_public_portfolios';

/**
 * Get stored public resume mappings
 */
export function getPublicResumesStore() {
  try {
    const raw = localStorage.getItem(PUBLIC_RESUMES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error('Error reading public resumes store:', e);
    return {};
  }
}

/**
 * Save public resume mappings
 */
export function savePublicResumesStore(store) {
  try {
    localStorage.setItem(PUBLIC_RESUMES_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Error saving public resumes store:', e);
  }
}

/**
 * Get public settings for a resume
 */
export function getResumePublicSettings(resumeId) {
  const store = getPublicResumesStore();
  const found = Object.values(store).find((item) => item.resumeId === resumeId);
  if (found) return found;

  // Default settings
  const defaultSlug = `cv-${resumeId.slice(0, 8)}`;
  return {
    resumeId,
    slug: defaultSlug,
    isPublic: false,
    hideContactInfo: false,
    passwordProtected: false,
    password: '',
    expiresAt: null, // ISO string if set
    createdAt: new Date().toISOString(),
    viewCount: 0,
    downloadCount: 0,
  };
}

/**
 * Update public settings for a resume
 */
export function updateResumePublicSettings(resumeId, settings) {
  const store = getPublicResumesStore();
  const existing = getResumePublicSettings(resumeId);

  const updated = {
    ...existing,
    ...settings,
    resumeId,
    updatedAt: new Date().toISOString(),
  };

  store[updated.slug] = updated;
  savePublicResumesStore(store);

  // Update in main resumes list as well
  try {
    const rawList = localStorage.getItem('ai_cv_resumes');
    if (rawList) {
      const resumes = JSON.parse(rawList);
      const idx = resumes.findIndex((r) => r.documentId === resumeId || r.resumeId === resumeId || String(r.id) === String(resumeId));
      if (idx !== -1) {
        resumes[idx].publicSlug = updated.slug;
        resumes[idx].isPublic = updated.isPublic;
        resumes[idx].hideContactInfo = updated.hideContactInfo;
        localStorage.setItem('ai_cv_resumes', JSON.stringify(resumes));
      }
    }
  } catch (e) {
    console.error('Error syncing public slug to resume list:', e);
  }

  return updated;
}

/**
 * Get public resume by slug (masks private info if requested)
 */
export function getPublicResumeBySlug(slug, providedPassword = '') {
  const store = getPublicResumesStore();
  const settings = store[slug];

  if (!settings || !settings.isPublic) {
    return { success: false, error: 'Resume link not found or disabled.', status: 404 };
  }

  if (settings.expiresAt && new Date(settings.expiresAt) < new Date()) {
    return { success: false, error: 'This public resume link has expired.', status: 410 };
  }

  if (settings.passwordProtected && settings.password) {
    if (!providedPassword || providedPassword !== settings.password) {
      return { success: false, requiresPassword: true, error: 'Password required to access this resume.', status: 401 };
    }
  }

  // Fetch full resume data
  try {
    const rawList = localStorage.getItem('ai_cv_resumes');
    const resumes = rawList ? JSON.parse(rawList) : [];
    const resume = resumes.find((r) => r.documentId === settings.resumeId || r.resumeId === settings.resumeId || String(r.id) === String(settings.resumeId));

    if (!resume) {
      return { success: false, error: 'Associated resume content not found.', status: 404 };
    }

    const norm = normalizeResumeData(resume);

    // Apply privacy masking if hideContactInfo is enabled
    if (settings.hideContactInfo) {
      norm.email = norm.email ? `${norm.email[0]}***@***.com` : '';
      norm.phone = norm.phone ? `${norm.phone.slice(0, 3)}***-****` : '';
      norm.address = norm.address ? 'Location Private' : '';
    }

    return {
      success: true,
      resume: norm,
      settings,
    };
  } catch (e) {
    console.error('Error retrieving public resume:', e);
    return { success: false, error: 'Failed to load public resume.', status: 500 };
  }
}

/**
 * Record view analytics
 */
export function recordPublicView(slug, source = 'Direct') {
  const store = getPublicResumesStore();
  const settings = store[slug];
  if (!settings) return;

  settings.viewCount = (settings.viewCount || 0) + 1;
  store[slug] = settings;
  savePublicResumesStore(store);

  // Record log entry
  try {
    const raw = localStorage.getItem(PUBLIC_ANALYTICS_KEY);
    const logs = raw ? JSON.parse(raw) : [];
    logs.push({
      id: `view_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      slug,
      resumeId: settings.resumeId,
      type: 'VIEW',
      timestamp: new Date().toISOString(),
      source,
    });
    // Keep max 500 logs
    localStorage.setItem(PUBLIC_ANALYTICS_KEY, JSON.stringify(logs.slice(-500)));
  } catch (e) {
    console.error('Error logging public view:', e);
  }
}

/**
 * Record download analytics
 */
export function recordPublicDownload(slug) {
  const store = getPublicResumesStore();
  const settings = store[slug];
  if (!settings) return;

  settings.downloadCount = (settings.downloadCount || 0) + 1;
  store[slug] = settings;
  savePublicResumesStore(store);

  try {
    const raw = localStorage.getItem(PUBLIC_ANALYTICS_KEY);
    const logs = raw ? JSON.parse(raw) : [];
    logs.push({
      id: `dl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      slug,
      resumeId: settings.resumeId,
      type: 'DOWNLOAD',
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(PUBLIC_ANALYTICS_KEY, JSON.stringify(logs.slice(-500)));
  } catch (e) {
    console.error('Error logging public download:', e);
  }
}

/**
 * Get analytics logs for a resume
 */
export function getResumeAnalytics(resumeId) {
  try {
    const raw = localStorage.getItem(PUBLIC_ANALYTICS_KEY);
    const logs = raw ? JSON.parse(raw) : [];
    const filtered = logs.filter((log) => log.resumeId === resumeId);

    const views = filtered.filter((l) => l.type === 'VIEW');
    const downloads = filtered.filter((l) => l.type === 'DOWNLOAD');

    return {
      totalViews: views.length,
      totalDownloads: downloads.length,
      logs: filtered,
    };
  } catch (e) {
    return { totalViews: 0, totalDownloads: 0, logs: [] };
  }
}

/**
 * Portfolio Generator Store & Helpers
 */
export function getPortfolioStore() {
  try {
    const raw = localStorage.getItem(PUBLIC_PORTFOLIOS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export function savePortfolioStore(store) {
  try {
    localStorage.setItem(PUBLIC_PORTFOLIOS_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Error saving portfolio store:', e);
  }
}

export function getResumePortfolioConfig(resumeId) {
  const store = getPortfolioStore();
  const found = Object.values(store).find((p) => p.resumeId === resumeId);
  if (found) return found;

  const defaultSlug = `portfolio-${resumeId.slice(0, 8)}`;
  return {
    resumeId,
    slug: defaultSlug,
    theme: 'modern-developer', // 'modern-developer' | 'executive-minimal' | 'creative-studio'
    customTagline: '',
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      website: '',
    },
    isPublished: true,
    updatedAt: new Date().toISOString(),
  };
}

export function saveResumePortfolioConfig(resumeId, config) {
  const store = getPortfolioStore();
  const existing = getResumePortfolioConfig(resumeId);

  const updated = {
    ...existing,
    ...config,
    resumeId,
    updatedAt: new Date().toISOString(),
  };

  store[updated.slug] = updated;
  savePortfolioStore(store);
  return updated;
}

export function getPortfolioBySlug(slug) {
  const store = getPortfolioStore();
  const config = store[slug];

  if (!config || !config.isPublished) {
    return { success: false, error: 'Portfolio not found or private.' };
  }

  try {
    const rawList = localStorage.getItem('ai_cv_resumes');
    const resumes = rawList ? JSON.parse(rawList) : [];
    const resume = resumes.find((r) => r.documentId === config.resumeId || r.resumeId === config.resumeId || String(r.id) === String(config.resumeId));

    if (!resume) {
      return { success: false, error: 'Resume content missing for this portfolio.' };
    }

    return {
      success: true,
      config,
      resume: normalizeResumeData(resume),
    };
  } catch (e) {
    return { success: false, error: 'Failed to load portfolio content.' };
  }
}
